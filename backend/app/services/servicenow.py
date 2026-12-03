from __future__ import annotations

import re
from typing import Any
from urllib.parse import urlparse

import httpx

from app.core.config import Settings

_SYS_ID = re.compile(r"^[0-9a-fA-F]{32}$")

# sysapproval_approver.state values we expose.
APPROVAL_STATES = {"requested", "approved", "rejected", "not_required", "cancelled"}


class ServiceNowError(RuntimeError):
    pass


class ServiceNowService:
    """Read service requests and approvals, and decide approvals, through the ServiceNow Table API.

    Uses one backend API user (basic auth) configured in the environment. Writes are never run
    directly from chat: they are proposed as pending actions and executed only after approval.
    """

    def __init__(self, settings: Settings):
        self.settings = settings

    # ── configuration ────────────────────────────────────────────────
    def configured(self) -> bool:
        s = self.settings
        return bool(s.servicenow_instance_url and s.servicenow_username and s.servicenow_password)

    def status(self) -> dict[str, Any]:
        if not self.configured():
            return {"connected": False}
        return {"connected": True, "instance": urlparse(self._base()).netloc}

    def _base(self) -> str:
        url = (self.settings.servicenow_instance_url or "").strip().rstrip("/")
        if url and not url.startswith("http"):
            url = f"https://{url}"
        return url

    # ── HTTP ─────────────────────────────────────────────────────────
    async def api(self, method: str, path: str, *, params: dict[str, Any] | None = None, body: Any = None) -> Any:
        if not self.configured():
            raise ServiceNowError("ServiceNow is not configured on the backend.")
        auth = (self.settings.servicenow_username or "", self.settings.servicenow_password.get_secret_value())  # type: ignore[union-attr]
        try:
            async with httpx.AsyncClient(timeout=30) as client:
                response = await client.request(
                    method,
                    f"{self._base()}/api/now/{path.lstrip('/')}",
                    params=params,
                    json=body,
                    auth=auth,
                    headers={"Accept": "application/json", "Content-Type": "application/json"},
                )
        except httpx.HTTPError as exc:
            raise ServiceNowError("PinePal could not reach ServiceNow. Please try again.") from exc

        if response.status_code == 401:
            raise ServiceNowError("ServiceNow rejected the configured credentials. Check the backend API user.")
        if response.status_code == 403:
            raise ServiceNowError("The ServiceNow API user does not have permission for that action.")
        if response.status_code == 404:
            raise ServiceNowError("ServiceNow could not find that record.")
        if response.is_error:
            message = "ServiceNow could not complete that request."
            try:
                detail = (response.json().get("error") or {}).get("message")
                if detail:
                    message = f"ServiceNow: {str(detail)[:200]}"
            except ValueError:
                pass
            raise ServiceNowError(message)
        if not response.content:
            return {}
        return response.json().get("result", {})

    # ── read tools ───────────────────────────────────────────────────
    async def run_read_tool(self, name: str, args: dict[str, Any]) -> dict[str, Any]:
        limit = min(max(int(args.get("limit") or 8), 1), 25)

        if name == "servicenow_list_approvals":
            state = str(args.get("state") or "requested").strip().lower()
            if state not in APPROVAL_STATES:
                raise ServiceNowError(f"State must be one of: {', '.join(sorted(APPROVAL_STATES))}.")
            clauses = [f"state={state}"]
            approver = _q(args.get("approver"), 100)
            if approver:
                clauses.append(f"approver.user_name={approver}")
            rows = await self.api(
                "GET", "table/sysapproval_approver",
                params={
                    "sysparm_query": "^".join(clauses) + "^ORDERBYDESCsys_created_on",
                    "sysparm_fields": "sys_id,state,approver,sysapproval,due_date,comments,sys_created_on",
                    "sysparm_display_value": "true",
                    "sysparm_exclude_reference_link": "true",
                    "sysparm_limit": limit,
                },
            )
            return {"type": "servicenow_approvals", "state": state, "items": [_approval(r) for r in rows]}

        if name == "servicenow_list_requests":
            clauses: list[str] = []
            state = _q(args.get("state"), 40)
            if state:
                clauses.append(f"request_state={state}")
            query = _q(args.get("query"), 100)
            if query:
                clauses.append(f"short_descriptionLIKE{query}^ORnumberLIKE{query}")
            rows = await self.api(
                "GET", "table/sc_request",
                params={
                    "sysparm_query": "^".join(clauses + ["ORDERBYDESCsys_created_on"]),
                    "sysparm_fields": "sys_id,number,short_description,request_state,approval,requested_for,opened_at,price,stage",
                    "sysparm_display_value": "true",
                    "sysparm_exclude_reference_link": "true",
                    "sysparm_limit": limit,
                },
            )
            return {"type": "servicenow_requests", "items": [_request(r) for r in rows]}

        if name == "servicenow_get_request":
            number = _q(args.get("number"), 30).upper()
            if not re.fullmatch(r"REQ\d{4,}", number):
                raise ServiceNowError("Give a request number like REQ0010001.")
            found = await self.api(
                "GET", "table/sc_request",
                params={
                    "sysparm_query": f"number={number}",
                    "sysparm_fields": "sys_id,number,short_description,description,request_state,approval,requested_for,opened_at,price,stage",
                    "sysparm_display_value": "true",
                    "sysparm_exclude_reference_link": "true",
                    "sysparm_limit": 1,
                },
            )
            if not found:
                raise ServiceNowError(f"I couldn't find request {number} in ServiceNow.")
            req = found[0]
            items = await self.api(
                "GET", "table/sc_req_item",
                params={
                    "sysparm_query": f"request={req['sys_id']}",
                    "sysparm_fields": "number,short_description,state,approval,price",
                    "sysparm_display_value": "true",
                    "sysparm_exclude_reference_link": "true",
                    "sysparm_limit": 20,
                },
            )
            detail = _request(req)
            detail["description"] = str(req.get("description") or "")[:2000]
            detail["items"] = [
                {"number": i.get("number", ""), "summary": i.get("short_description", ""), "state": i.get("state", ""), "approval": i.get("approval", ""), "price": i.get("price", "")}
                for i in items
            ]
            return {"type": "servicenow_request", "item": detail}

        raise ServiceNowError("That ServiceNow read action is not available.")

    # ── write tools (run only after explicit user approval) ──────────
    async def run_write_tool(self, name: str, args: dict[str, Any]) -> dict[str, Any]:
        if name != "servicenow_decide_approvals":
            raise ServiceNowError("That ServiceNow write action is not available.")
        decision = str(args.get("decision") or "").strip().lower()
        if decision not in {"approved", "rejected"}:
            raise ServiceNowError("Decision must be approved or rejected.")
        ids = validate_approval_ids(args.get("approval_ids"))
        comment = str(args.get("comment") or "").strip()[:500]

        done: list[dict[str, str]] = []
        failed: list[dict[str, str]] = []
        for approval_id in ids:
            try:
                row = await self.api(
                    "PATCH", f"table/sysapproval_approver/{approval_id}",
                    params={"sysparm_display_value": "true", "sysparm_exclude_reference_link": "true", "sysparm_fields": "sys_id,state,sysapproval"},
                    body={"state": decision, **({"comments": comment} if comment else {})},
                )
                done.append({"id": approval_id, "state": str(row.get("state", decision)), "request": str(row.get("sysapproval", ""))})
            except ServiceNowError as exc:
                failed.append({"id": approval_id, "error": str(exc)})
        if not done:
            raise ServiceNowError(failed[0]["error"] if failed else "No approvals were updated.")
        return {"type": "servicenow_decided", "decision": decision, "updated": done, "failed": failed}


def validate_approval_ids(value: Any) -> list[str]:
    if not isinstance(value, list) or not value:
        raise ServiceNowError("Choose at least one approval.")
    ids = [str(v).strip() for v in value]
    if len(ids) > 25:
        raise ServiceNowError("Decide at most 25 approvals at a time.")
    if any(not _SYS_ID.match(i) for i in ids):
        raise ServiceNowError("One of the approval ids is not valid.")
    return list(dict.fromkeys(ids))


def _q(value: Any, limit: int) -> str:
    """Make a user value safe inside an encoded query: no operators or separators."""
    return re.sub(r"[\^=<>!@\n\r]", " ", str(value or "")).strip()[:limit]


def _approval(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": row.get("sys_id", ""),
        "state": row.get("state", ""),
        "approver": row.get("approver", ""),
        "for": row.get("sysapproval", ""),
        "due": row.get("due_date", ""),
        "comments": str(row.get("comments") or "")[:300],
        "created": row.get("sys_created_on", ""),
    }


def _request(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": row.get("sys_id", ""),
        "number": row.get("number", ""),
        "summary": row.get("short_description", ""),
        "state": row.get("request_state", ""),
        "approval": row.get("approval", ""),
        "stage": row.get("stage", ""),
        "requested_for": row.get("requested_for", ""),
        "opened": row.get("opened_at", ""),
        "price": row.get("price", ""),
    }
