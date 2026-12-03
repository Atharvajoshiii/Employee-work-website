from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any
from urllib.parse import quote

import httpx

from app.core.config import Settings
from app.services.supabase_store import SupabaseStore

ATLASSIAN_AUTHORIZE = "https://auth.atlassian.com/authorize"
ATLASSIAN_TOKEN = "https://auth.atlassian.com/oauth/token"
ATLASSIAN_RESOURCES = "https://api.atlassian.com/oauth/token/accessible-resources"
PROJECT_KEY = "KAN"


class JiraError(RuntimeError):
    pass


class JiraService:
    def __init__(self, settings: Settings, store: SupabaseStore):
        self.settings = settings
        self.store = store

    def require_oauth_config(self) -> None:
        if not all((self.settings.jira_client_id, self.settings.jira_client_secret, self.settings.jira_redirect_uri, self.settings.jira_site_url)):
            raise JiraError("Jira OAuth configuration is incomplete in the backend environment.")

    async def authorization_url(self, user_id: str) -> str:
        self.require_oauth_config()
        import secrets
        state = secrets.token_urlsafe(32)
        await self.store.request(
            "POST", "jira_oauth_states",
            params={"on_conflict": "state"},
            json_body={"state": state, "user_id": user_id, "expires_at": (datetime.now(timezone.utc) + timedelta(minutes=10)).isoformat()},
            prefer="resolution=merge-duplicates,return=minimal",
        )
        scopes = "read:jira-work write:jira-work read:jira-user offline_access"
        query = {
            "audience": "api.atlassian.com",
            "client_id": self.settings.jira_client_id or "",
            "scope": scopes,
            "redirect_uri": self.settings.jira_redirect_uri or "",
            "state": state,
            "response_type": "code",
            "prompt": "consent",
        }
        return f"{ATLASSIAN_AUTHORIZE}?{httpx.QueryParams(query)}"

    async def finish_oauth(self, code: str, state: str) -> None:
        self.require_oauth_config()
        rows = await self.store.request(
            "DELETE", "jira_oauth_states",
            params={"state": f"eq.{state}", "expires_at": f"gt.{datetime.now(timezone.utc).isoformat()}", "select": "user_id"},
            prefer="return=representation",
        )
        if not rows:
            raise JiraError("That Jira sign-in link expired or was already used. Please connect again.")
        user_id = rows[0]["user_id"]
        async with httpx.AsyncClient(timeout=25) as client:
            token_response = await client.post(
                ATLASSIAN_TOKEN,
                json={
                    "grant_type": "authorization_code",
                    "client_id": self.settings.jira_client_id,
                    "client_secret": self.settings.jira_client_secret.get_secret_value(),
                    "code": code,
                    "redirect_uri": self.settings.jira_redirect_uri,
                },
            )
            if token_response.is_error:
                raise JiraError("Jira could not finish authorization. Please try connecting again.")
            token = token_response.json()
            resources_response = await client.get(
                ATLASSIAN_RESOURCES,
                headers={"Authorization": f"Bearer {token['access_token']}", "Accept": "application/json"},
            )
            if resources_response.is_error:
                raise JiraError("Jira authorized the app, but PinePal could not find your Jira site.")
            resources = resources_response.json()

        expected_site = (self.settings.jira_site_url or "").rstrip("/").lower()
        resource = next((item for item in resources if str(item.get("url", "")).rstrip("/").lower() == expected_site), None)
        if resource is None:
            raise JiraError("The authorized Atlassian account does not have access to the configured Jira site.")

        now = datetime.now(timezone.utc)
        await self.store.request(
            "POST", "jira_connections", params={"on_conflict": "user_id"},
            json_body={
                "user_id": user_id,
                "cloud_id": resource["id"],
                "site_url": resource["url"],
                "access_token": token["access_token"],
                "refresh_token": token.get("refresh_token", ""),
                "expires_at": (now + timedelta(seconds=int(token.get("expires_in", 3600)))).isoformat(),
                "granted_scopes": token.get("scope", "").split(),
                "connected_at": now.isoformat(),
                "updated_at": now.isoformat(),
            },
            prefer="resolution=merge-duplicates,return=minimal",
        )

    async def connection(self, user_id: str) -> dict[str, Any] | None:
        rows = await self.store.request(
            "GET", "jira_connections",
            params={"user_id": f"eq.{user_id}", "select": "user_id,cloud_id,site_url,access_token,refresh_token,expires_at,granted_scopes,connected_at", "limit": "1"},
        )
        return rows[0] if rows else None

    async def status(self, user_id: str) -> dict[str, Any]:
        row = await self.connection(user_id)
        if not row:
            return {"connected": False, "project_key": PROJECT_KEY}
        expiry = datetime.fromisoformat(row["expires_at"].replace("Z", "+00:00"))
        if expiry <= datetime.now(timezone.utc) + timedelta(seconds=60):
            try:
                row = await self._refresh(row)
            except JiraError:
                return {"connected": False, "project_key": PROJECT_KEY}
        return {"connected": True, "site_url": row["site_url"], "project_key": PROJECT_KEY}

    async def api(self, user_id: str, method: str, path: str, *, params=None, body=None) -> Any:
        row = await self.connection(user_id)
        if not row:
            raise JiraError("Jira is not connected. Connect Jira to continue.")
        expiry = datetime.fromisoformat(row["expires_at"].replace("Z", "+00:00"))
        if expiry <= datetime.now(timezone.utc) + timedelta(seconds=60):
            row = await self._refresh(row)
        base_url = f"https://api.atlassian.com/ex/jira/{row['cloud_id']}/rest/api/3"
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.request(
                method, f"{base_url}/{path.lstrip('/')}", params=params,
                headers={"Authorization": f"Bearer {row['access_token']}", "Accept": "application/json", "Content-Type": "application/json"},
                json=body,
            )
        if response.status_code == 401:
            raise JiraError("Jira authorization expired. Disconnect and connect Jira again.")
        if response.is_error:
            message = "Jira could not complete that request. Check the project permissions and issue fields, then try again."
            try:
                payload = response.json()
                errors = payload.get("errors") or {}
                if errors:
                    message = "Jira rejected one or more fields: " + "; ".join(str(v) for v in errors.values())
                elif payload.get("errorMessages"):
                    message = "; ".join(payload["errorMessages"])
            except ValueError:
                pass
            raise JiraError(message)
        if not response.content:
            return {"ok": True}
        return response.json()

    async def _refresh(self, row: dict[str, Any]) -> dict[str, Any]:
        if not row.get("refresh_token"):
            raise JiraError("Jira authorization expired. Connect Jira again to continue.")
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(
                ATLASSIAN_TOKEN,
                json={
                    "grant_type": "refresh_token",
                    "client_id": self.settings.jira_client_id,
                    "client_secret": self.settings.jira_client_secret.get_secret_value() if self.settings.jira_client_secret else "",
                    "refresh_token": row["refresh_token"],
                },
            )
        if response.is_error:
            raise JiraError("Jira authorization expired. Connect Jira again to continue.")
        token = response.json()
        row.update(token)
        row["expires_at"] = (datetime.now(timezone.utc) + timedelta(seconds=int(token.get("expires_in", 3600)))).isoformat()
        await self.store.request(
            "PATCH", "jira_connections", params={"user_id": f"eq.{row['user_id']}"},
            json_body={"access_token": row["access_token"], "refresh_token": row.get("refresh_token", row["refresh_token"]), "expires_at": row["expires_at"], "updated_at": datetime.now(timezone.utc).isoformat()},
            prefer="return=minimal",
        )
        return row

    async def run_read_tool(self, user_id: str, name: str, args: dict[str, Any]) -> dict[str, Any]:
        if name == "jira_search_issues":
            query = str(args.get("query", "")).strip()
            status = str(args.get("status", "")).strip()
            assignee = str(args.get("assignee") or "").strip()
            clauses = [f"project = {PROJECT_KEY}"]
            # Status-only natural-language searches should not also be treated
            # as a full-text phrase. For example, KAN-2 may be In Progress
            # without the words "in progress" appearing in its summary/body.
            if status and _is_status_only_query(query, status):
                query = ""
            issue_key = query.upper()
            if issue_key.startswith(f"{PROJECT_KEY}-") and issue_key[len(PROJECT_KEY) + 1:].isdigit():
                clauses.append(f"key = {issue_key}")
            elif query:
                clauses.append(f'text ~ "{_jql_escape(query)}"')
            if status:
                if status.casefold() in {"open", "unresolved", "not done"}:
                    clauses.append("statusCategory != Done")
                elif status.casefold() in {"done", "complete", "completed"}:
                    clauses.append("statusCategory = Done")
                else:
                    clauses.append(f'status = "{_jql_escape(status)}"')
            if assignee.casefold() in {"me", "myself", "currentuser", "current user", "assigned to me"}:
                clauses.append("assignee = currentUser()")
            elif assignee:
                people = await self.api(user_id, "GET", "user/assignable/search", params={"project": PROJECT_KEY, "query": assignee[:100], "maxResults": 10})
                exact = [person for person in people if str(person.get("displayName", "")).casefold() == assignee.casefold()]
                if len(exact) != 1:
                    raise JiraError(f"I couldn’t identify one exact assignable Jira user named ‘{assignee}’. Try their exact Jira display name.")
                account_id = str(exact[0].get("accountId", ""))
                if not account_id:
                    raise JiraError("Jira did not return an account ID for that user. Try again or search by another exact display name.")
                clauses.append(f'assignee = "{_jql_escape(account_id)}"')
            data = await self.api(user_id, "GET", "search/jql", params={"jql": " AND ".join(clauses) + " ORDER BY updated DESC", "maxResults": min(max(int(args.get("limit", 8)), 1), 20), "fields": "summary,status,issuetype,priority,assignee,updated"})
            return {"type": "issues", "items": [_simplify_issue(item, self.settings.jira_site_url or "") for item in data.get("issues", [])]}
        if name == "jira_get_issue":
            key = _require_issue_key(args.get("issue_key"))
            data = await self.api(user_id, "GET", f"issue/{quote(key)}", params={"fields": "summary,description,status,issuetype,priority,assignee,reporter,created,updated,duedate,labels,comment"})
            return {"type": "issue", "item": _simplify_issue(data, self.settings.jira_site_url or "", detail=True)}
        if name == "jira_get_project":
            data = await self.api(user_id, "GET", f"project/{PROJECT_KEY}")
            return {"type": "project", "item": {"key": data.get("key"), "name": data.get("name"), "description": _plain_text(data.get("description")), "project_type": data.get("projectTypeKey")}}
        raise JiraError("That Jira read action is not available.")

    async def run_write_tool(self, user_id: str, name: str, args: dict[str, Any]) -> dict[str, Any]:
        if name == "jira_create_issue":
            issue_type = str(args.get("issue_type") or "Task").strip()
            project = await self.api(user_id, "GET", f"project/{PROJECT_KEY}")
            issue_types = project.get("issueTypes") or []
            match = next((item for item in issue_types if str(item.get("name", "")).casefold() == issue_type.casefold()), None)
            if not match and issue_type.casefold() == "task":
                match = next((item for item in issue_types if "task" in str(item.get("name", "")).casefold()), None)
            if not match:
                available = ", ".join(str(item.get("name", "")) for item in issue_types if item.get("name"))
                if not available:
                    raise JiraError("Jira did not return the issue types available in KAN. Check that the connected account can browse this project.")
                raise JiraError(f"KAN accepts these issue types: {available}. Choose one and try again.")
            issue_type_id = str(match.get("id") or "")
            if not issue_type_id:
                raise JiraError("Jira did not return an ID for that KAN issue type. Please try again.")
            fields = {"project": {"key": PROJECT_KEY}, "summary": _required_text(args.get("summary"), "Issue summary", 255), "issuetype": {"id": issue_type_id}}
            if args.get("description"):
                fields["description"] = _adf(str(args["description"]))
            data = await self.api(user_id, "POST", "issue", body={"fields": fields})
            return await self._issue_after_write(user_id, data["key"], {"summary": fields["summary"], "status": "Created", "issue_type": match["name"]})
        if name == "jira_update_issue":
            key = _require_issue_key(args.get("issue_key"))
            fields: dict[str, Any] = {}
            if args.get("summary") is not None:
                fields["summary"] = _required_text(args["summary"], "Issue summary", 255)
            if args.get("description") is not None:
                fields["description"] = _adf(str(args["description"]))
            if args.get("priority") is not None:
                fields["priority"] = {"name": _required_text(args["priority"], "Priority", 50)}
            if not fields:
                raise JiraError("Tell me which issue field to update.")
            await self.api(user_id, "PUT", f"issue/{quote(key)}", body={"fields": fields})
            return await self._issue_after_write(user_id, key, {"summary": fields.get("summary", key), "status": "Updated"})
        if name == "jira_assign_issue":
            key = _require_issue_key(args.get("issue_key"))
            query = _required_text(args.get("assignee_query"), "Assignee", 100)
            matches = await self.api(user_id, "GET", "user/assignable/search", params={"project": PROJECT_KEY, "query": query, "maxResults": 10})
            exact = [person for person in matches if person.get("displayName", "").casefold() == query.casefold()]
            if len(exact) != 1:
                return {"type": "assignee_choices", "issue_key": key, "query": query, "items": [{"display_name": person.get("displayName", ""), "account_id": person.get("accountId", "")} for person in matches[:8]]}
            await self.api(user_id, "PUT", f"issue/{quote(key)}/assignee", body={"accountId": exact[0]["accountId"]})
            return await self._issue_after_write(user_id, key, {"summary": key, "status": "Assigned", "assignee": exact[0].get("displayName", query)})
        if name == "jira_add_comment":
            key = _require_issue_key(args.get("issue_key"))
            text = _required_text(args.get("comment"), "Comment", 5000)
            await self.api(user_id, "POST", f"issue/{quote(key)}/comment", body={"body": _adf(text)})
            return await self._issue_after_write(user_id, key, {"summary": key, "status": "Comment added"})
        if name == "jira_transition_issue":
            key = _require_issue_key(args.get("issue_key"))
            target = _required_text(args.get("status"), "Status", 50)
            transitions = await self.api(user_id, "GET", f"issue/{quote(key)}/transitions")
            found = next((item for item in transitions.get("transitions", []) if item.get("name", "").casefold() == target.casefold() or item.get("to", {}).get("name", "").casefold() == target.casefold()), None)
            if not found:
                return {"type": "transitions", "issue_key": key, "requested_status": target, "items": [{"name": item.get("to", {}).get("name", item.get("name", ""))} for item in transitions.get("transitions", [])]}
            await self.api(user_id, "POST", f"issue/{quote(key)}/transitions", body={"transition": {"id": found["id"]}})
            return await self._issue_after_write(user_id, key, {"summary": key, "status": target})
        raise JiraError("That Jira write action is not available.")

    async def _issue_after_write(self, user_id: str, key: str, fallback: dict[str, Any]) -> dict[str, Any]:
        try:
            return (await self.run_read_tool(user_id, "jira_get_issue", {"issue_key": key}))["item"]
        except JiraError:
            return {
                "key": key,
                "summary": fallback.get("summary", key),
                "status": fallback.get("status", "Updated"),
                "issue_type": fallback.get("issue_type", "Issue"),
                "priority": "",
                "assignee": fallback.get("assignee", "Unchanged"),
                "updated": "",
                "url": f"{(self.settings.jira_site_url or '').rstrip('/')}/browse/{key}",
            }


def _jql_escape(value: str) -> str:
    return value.replace("\\", "\\\\").replace('"', '\\"')[:100]


def _is_status_only_query(query: str, status: str) -> bool:
    """Recognize status wording that should be expressed only as JQL status."""
    import re

    query_words = re.findall(r"[a-z0-9]+", query.casefold())
    status_words = set(re.findall(r"[a-z0-9]+", status.casefold()))
    if not status_words or not status_words.issubset(set(query_words)):
        return False
    filler = {
        "a", "all", "are", "currently", "find", "for", "in", "is", "issue", "issues",
        "list", "me", "my", "of", "please", "project", "show", "the", "what",
        "work", "kan", "task", "tasks", "ticket", "tickets",
    }
    return not (set(query_words) - status_words - filler)


def _require_issue_key(value: Any) -> str:
    key = _required_text(value, "Issue key", 30).upper()
    if not key.startswith(f"{PROJECT_KEY}-") or not key[len(PROJECT_KEY) + 1:].isdigit():
        raise JiraError(f"This PinePal Jira agent is currently limited to {PROJECT_KEY} issues.")
    return key


def _required_text(value: Any, label: str, limit: int) -> str:
    text = str(value or "").strip()
    if not text:
        raise JiraError(f"{label} is required.")
    if len(text) > limit:
        raise JiraError(f"{label} is too long (maximum {limit} characters).")
    return text


def _adf(text: str) -> dict[str, Any]:
    return {"type": "doc", "version": 1, "content": [{"type": "paragraph", "content": [{"type": "text", "text": text[:10000]}]}]}


def _plain_text(value: Any) -> str:
    if isinstance(value, str):
        return value
    if isinstance(value, dict):
        if value.get("type") == "text":
            return str(value.get("text", ""))
        return " ".join(filter(None, (_plain_text(part) for part in value.get("content", []))))
    if isinstance(value, list):
        return " ".join(filter(None, (_plain_text(part) for part in value)))
    return ""


def _simplify_issue(issue: dict[str, Any], site_url: str, detail: bool = False) -> dict[str, Any]:
    fields = issue.get("fields", {})
    result = {
        "key": issue.get("key", ""),
        "summary": fields.get("summary", "Untitled issue"),
        "status": (fields.get("status") or {}).get("name", "Unknown"),
        "issue_type": (fields.get("issuetype") or {}).get("name", "Issue"),
        "priority": (fields.get("priority") or {}).get("name", ""),
        "assignee": (fields.get("assignee") or {}).get("displayName", "Unassigned"),
        "updated": fields.get("updated", ""),
        "url": f"{site_url.rstrip('/')}/browse/{issue.get('key', '')}",
    }
    if detail:
        comments = (fields.get("comment") or {}).get("comments", [])
        result.update({
            "description": _plain_text(fields.get("description")),
            "reporter": (fields.get("reporter") or {}).get("displayName", ""),
            "created": fields.get("created", ""),
            "due_date": fields.get("duedate", ""),
            "labels": fields.get("labels", []),
            "comments": [{"author": (comment.get("author") or {}).get("displayName", ""), "body": _plain_text(comment.get("body")), "created": comment.get("created", "")} for comment in comments[-3:]],
        })
    return result
