from __future__ import annotations

import base64
import json
import logging
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any
from urllib.parse import quote, urlencode

import httpx

from app.core.config import Settings
from app.services.supabase_store import SupabaseStore

GRAPH = "https://graph.microsoft.com/v1.0"
AUTH = "https://login.microsoftonline.com"
logger = logging.getLogger(__name__)
SCOPES = {
    "teams": ["openid", "profile", "email", "offline_access", "Chat.ReadBasic", "Chat.Read", "ChatMessage.Send"],
    "outlook": ["openid", "profile", "email", "offline_access", "Mail.Read", "Mail.Send", "Calendars.ReadWrite"],
}


class MicrosoftError(RuntimeError):
    pass


class MicrosoftGraphService:
    def __init__(self, settings: Settings, store: SupabaseStore):
        self.settings, self.store = settings, store

    def _config(self) -> tuple[str, str, str, bytes]:
        if not (self.settings.microsoft_client_id and self.settings.microsoft_client_secret and self.settings.microsoft_redirect_uri and self.settings.microsoft_token_encryption_key):
            raise MicrosoftError("Microsoft connection is not configured on the backend.")
        try:
            key = bytes.fromhex(self.settings.microsoft_token_encryption_key.get_secret_value())
        except ValueError as exc:
            raise MicrosoftError("Microsoft token encryption key must be a 64-character hexadecimal value.") from exc
        if len(key) != 32:
            raise MicrosoftError("Microsoft token encryption key must decode to exactly 32 bytes.")
        return self.settings.microsoft_client_id, self.settings.microsoft_client_secret.get_secret_value(), self.settings.microsoft_redirect_uri, key

    async def authorization_url(self, user_id: str, service: str) -> str:
        if service not in SCOPES:
            raise MicrosoftError("Choose Teams or Outlook to connect.")
        client_id, _, redirect, _ = self._config()
        state = secrets.token_urlsafe(32)
        await self.store.request("POST", "microsoft_oauth_states", json_body={"state": state, "user_id": user_id, "service": service, "expires_at": (datetime.now(timezone.utc) + timedelta(minutes=10)).isoformat()}, prefer="return=minimal")
        query = urlencode({"client_id": client_id, "response_type": "code", "redirect_uri": redirect, "response_mode": "query", "scope": " ".join(SCOPES[service]), "state": state, "prompt": "consent"})
        return f"{AUTH}/{self.settings.microsoft_tenant_id}/oauth2/v2.0/authorize?{query}"

    async def finish_oauth(self, code: str, state: str) -> None:
        _, secret, redirect, _ = self._config()
        rows = await self.store.request("DELETE", "microsoft_oauth_states", params={"state": f"eq.{state}", "expires_at": f"gt.{datetime.now(timezone.utc).isoformat()}", "select": "user_id,service"}, prefer="return=representation")
        if not rows:
            raise MicrosoftError("That Microsoft sign-in link expired or was already used. Please connect again.")
        pending = rows[0]
        async with httpx.AsyncClient(timeout=25) as client:
            response = await client.post(f"{AUTH}/{self.settings.microsoft_tenant_id}/oauth2/v2.0/token", data={"client_id": self.settings.microsoft_client_id, "client_secret": secret, "grant_type": "authorization_code", "code": code, "redirect_uri": redirect, "scope": " ".join(SCOPES[pending['service']])})
        if response.is_error or not response.json().get("access_token"):
            raise MicrosoftError("Microsoft could not finish authorization. Check that the registered callback exactly matches the backend URL.")
        token = response.json()
        now = datetime.now(timezone.utc)
        encrypted = self._encrypt(json.dumps(token, separators=(",", ":")).encode())
        table = "microsoft_teams_connections" if pending["service"] == "teams" else "microsoft_outlook_connections"
        await self.store.request("POST", table, params={"on_conflict": "user_id"}, json_body={"user_id": pending["user_id"], "encrypted_token": encrypted, "granted_scopes": token.get("scope", "").split(), "expires_at": (now + timedelta(seconds=int(token.get("expires_in", 3600)))).isoformat(), "connected_at": now.isoformat(), "updated_at": now.isoformat()}, prefer="resolution=merge-duplicates,return=minimal")

    def _encrypt(self, data: bytes) -> str:
        AESGCM = _aes_gcm()
        _, _, _, key = self._config()
        nonce = secrets.token_bytes(12)
        return base64.urlsafe_b64encode(nonce + AESGCM(key).encrypt(nonce, data, b"pinepal-microsoft-v1")).decode()

    def _decrypt(self, value: str) -> dict[str, Any]:
        AESGCM = _aes_gcm()
        _, _, _, key = self._config()
        try:
            raw = base64.urlsafe_b64decode(value.encode())
            return json.loads(AESGCM(key).decrypt(raw[:12], raw[12:], b"pinepal-microsoft-v1"))
        except Exception as exc:
            raise MicrosoftError("Microsoft authorization data could not be decrypted. Reconnect the app.") from exc

    async def _refresh_token(self, user_id: str, service: str, token: dict[str, Any]) -> dict[str, Any]:
        refresh_token = token.get("refresh_token")
        if not refresh_token:
            raise MicrosoftError(
                f"{service.title()} sign-in did not provide a refresh token. Reconnect it from your Profile."
            )

        _, secret, _, _ = self._config()
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(
                f"{AUTH}/{self.settings.microsoft_tenant_id}/oauth2/v2.0/token",
                data={
                    "client_id": self.settings.microsoft_client_id,
                    "client_secret": secret,
                    "grant_type": "refresh_token",
                    "refresh_token": refresh_token,
                },
            )

        if response.is_error:
            # Microsoft error codes are useful for diagnosing revoked consent or
            # invalid refresh tokens; never surface the response body or tokens.
            try:
                error_code = str(response.json().get("error", ""))
            except (ValueError, AttributeError):
                error_code = ""
            suffix = f" ({error_code})" if error_code else ""
            raise MicrosoftError(
                f"{service.title()} authorization could not be renewed{suffix}. Reconnect it from your Profile."
            )

        refreshed = response.json()
        if not refreshed.get("access_token"):
            raise MicrosoftError(
                f"Microsoft did not return a renewed {service.title()} token. Reconnect it from your Profile."
            )
        refreshed["refresh_token"] = refreshed.get("refresh_token", refresh_token)
        if not refreshed.get("scope") and token.get("scope"):
            refreshed["scope"] = token["scope"]

        table = "microsoft_teams_connections" if service == "teams" else "microsoft_outlook_connections"
        new_expiry = datetime.now(timezone.utc) + timedelta(seconds=int(refreshed.get("expires_in", 3600)))
        await self.store.request(
            "PATCH",
            table,
            params={"user_id": f"eq.{user_id}"},
            json_body={
                "encrypted_token": self._encrypt(json.dumps(refreshed, separators=(",", ":")).encode()),
                "granted_scopes": refreshed.get("scope", "").split(),
                "expires_at": new_expiry.isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat(),
            },
            prefer="return=minimal",
        )
        return refreshed

    async def _token(self, user_id: str, service: str, *, force_refresh: bool = False) -> str:
        table = "microsoft_teams_connections" if service == "teams" else "microsoft_outlook_connections"
        rows = await self.store.request("GET", table, params={"user_id": f"eq.{user_id}", "select": "encrypted_token,expires_at", "limit": "1"})
        if not rows:
            raise MicrosoftError(f"{service.title()} is not connected. Connect it from your Profile to continue.")
        token = self._decrypt(rows[0]["encrypted_token"])
        expires_at = datetime.fromisoformat(str(rows[0]["expires_at"]).replace("Z", "+00:00"))
        if force_refresh or expires_at <= datetime.now(timezone.utc) + timedelta(seconds=90):
            token = await self._refresh_token(user_id, service, token)
        return token["access_token"]

    async def status(self, user_id: str) -> dict[str, bool]:
        import asyncio

        services = (("teams", "microsoft_teams_connections"), ("outlook", "microsoft_outlook_connections"))
        # The two lookups are independent: run them together rather than one after the other.
        results = await asyncio.gather(
            *(self.store.request("GET", table, params={"user_id": f"eq.{user_id}", "select": "user_id", "limit": "1"}) for _, table in services)
        )
        return {service: bool(rows) for (service, _), rows in zip(services, results)}

    async def request(self, user_id: str, service: str, method: str, path: str, *, params=None, body=None) -> Any:
        token = await self._token(user_id, service)
        encoded_path = path.lstrip("/")
        if service == "teams" and "/chats/" in f"/{encoded_path}":
            encoded_path = encoded_path.replace("me/chats/", "chats/", 1)
            parts = encoded_path.split("/")
            if len(parts) > 1:
                parts[1] = quote(parts[1], safe="")
            encoded_path = "/".join(parts)
        async with httpx.AsyncClient(timeout=30) as client:
            headers = {"Authorization": f"Bearer {token}", "Accept": "application/json", "Content-Type": "application/json"}
            if params and "$search" in params:
                headers["ConsistencyLevel"] = "eventual"
            response = await client.request(method, f"{GRAPH}/{encoded_path}", params=params, json=body, headers=headers)
        if response.status_code == 401:
            # Tokens can be invalidated before their advertised expiry. Refresh
            # once and retry the rejected request before asking for sign-in.
            token = await self._token(user_id, service, force_refresh=True)
            async with httpx.AsyncClient(timeout=30) as client:
                response = await client.request(method, f"{GRAPH}/{encoded_path}", params=params, json=body, headers={**headers, "Authorization": f"Bearer {token}"})
        if response.status_code == 401:
            raise MicrosoftError(
                f"Microsoft rejected the renewed {service.title()} access token. Reconnect from your Profile and verify the app's Microsoft Graph permissions and account type."
            )
        if response.status_code == 403:
            raise MicrosoftError(f"Microsoft denied this {service.title()} action. Check the delegated Graph permissions and user consent in Entra.")
        if response.is_error:
            # Preserve a useful, sanitized Graph diagnostic for the chat UI and
            # backend logs. Never include request headers, access tokens, or the
            # full response body in either place.
            try:
                graph_error = response.json().get("error", {})
                error_code = str(graph_error.get("code", ""))[:100]
                error_message = str(graph_error.get("message", ""))[:240]
            except (ValueError, AttributeError):
                error_code, error_message = "", ""
            request_id = response.headers.get("request-id", "")[:100]
            logger.warning(
                "Microsoft Graph request failed: service=%s status=%s code=%s request_id=%s",
                service, response.status_code, error_code or "unknown", request_id or "unknown",
            )
            details = f" ({error_code})" if error_code else f" (HTTP {response.status_code})"
            if error_message:
                details += f" {error_message}"
            raise MicrosoftError(
                f"Microsoft Graph could not complete the {service.title()} request{details}"
            )
        return response.json() if response.content else {"ok": True}

    async def run_read_tool(self, user_id: str, name: str, args: dict[str, Any]) -> dict[str, Any]:
        limit = min(max(int(args.get("limit", 8)), 1), 20)
        if name == "teams_list_chats":
            data = await self.request(user_id, "teams", "GET", "me/chats", params={"$top": limit, "$orderby": "lastMessagePreview/createdDateTime desc", "$expand": "members,lastMessagePreview"})
            return {"type": "teams_chats", "items": [_chat(x) for x in data.get("value", [])]}
        if name == "teams_get_messages":
            chat_id = str(args.get("chat_id", ""))[:200]
            data = await self.request(user_id, "teams", "GET", f"me/chats/{chat_id}/messages", params={"$top": limit, "$orderby": "createdDateTime desc"})
            return {"type": "teams_messages", "items": [_message(x) for x in data.get("value", [])]}
        if name == "teams_search_messages":
            chats = (await self.request(user_id, "teams", "GET", "me/chats", params={"$top": 10, "$select": "id,topic,chatType"})).get("value", [])
            query = str(args.get("query", "")).casefold()[:100]
            found = []
            for chat in chats[:10]:
                data = await self.request(user_id, "teams", "GET", f"me/chats/{chat['id']}/messages", params={"$top": 50, "$orderby": "createdDateTime desc"})
                found.extend({**_message(m), "chat_id": chat["id"], "chat_topic": chat.get("topic") or "Chat"} for m in data.get("value", []) if query in _message(m)["content"].casefold())
                if len(found) >= limit: break
            return {"type": "teams_messages", "items": found[:limit]}
        if name == "outlook_search_mail":
            # Graph message $search already orders matches by sent date. Keep
            # $orderby for the unfiltered recent-mail view only; combining
            # unrelated sort behavior with search can trigger Graph query
            # validation errors on some mailbox types.
            query = " ".join(str(args.get("query", "")).replace('"', "").split())[:100]
            params = {"$top": limit, "$select": "id,subject,from,toRecipients,receivedDateTime,bodyPreview,isRead,webLink"}
            if query:
                params["$search"] = f'"{query}"'
            else:
                params["$orderby"] = "receivedDateTime desc"
            data = await self.request(user_id, "outlook", "GET", "me/messages", params=params)
            return {"type": "outlook_messages", "items": [_mail(x) for x in data.get("value", [])]}
        if name == "outlook_get_mail":
            message_id = str(args.get("message_id", ""))[:300]
            data = await self.request(user_id, "outlook", "GET", f"me/messages/{quote(message_id, safe='')}", params={"$select": "id,subject,from,toRecipients,ccRecipients,receivedDateTime,body,isRead,webLink"})
            return {"type": "outlook_message", "item": _mail(data, include_body=True)}
        if name == "outlook_list_calendar":
            start, end = str(args.get("start", "")), str(args.get("end", ""))
            data = await self.request(user_id, "outlook", "GET", "me/calendarView", params={"startDateTime": start, "endDateTime": end, "$top": limit, "$orderby": "start/dateTime", "$select": "id,subject,start,end,location,organizer,isCancelled,webLink"})
            return {"type": "outlook_events", "items": [_event(x) for x in data.get("value", [])]}
        if name == "outlook_list_folders":
            data = await self.request(user_id, "outlook", "GET", "me/mailFolders", params={"$top": limit, "$select": "id,displayName,totalItemCount,unreadItemCount"})
            return {"type": "outlook_folders", "items": data.get("value", [])}
        raise MicrosoftError("That Microsoft read action is not available.")

    async def run_write_tool(self, user_id: str, name: str, args: dict[str, Any]) -> dict[str, Any]:
        if name == "teams_send_message":
            chat_id = str(args.get("chat_id", ""))[:200]
            text = _required(args.get("message"), "Message", 5000)
            result = await self.request(user_id, "teams", "POST", f"me/chats/{chat_id}/messages", body={"body": {"contentType": "text", "content": text}})
            return {"type": "teams_sent", "id": result.get("id"), "message": text}
        if name == "outlook_send_mail":
            to = _required(args.get("to"), "Recipient", 320)
            subject = _required(args.get("subject"), "Subject", 255)
            body = _required(args.get("body"), "Email body", 10000)
            await self.request(user_id, "outlook", "POST", "me/sendMail", body={"message": {"subject": subject, "body": {"contentType": "Text", "content": body}, "toRecipients": [{"emailAddress": {"address": to}}]}, "saveToSentItems": True})
            return {"type": "outlook_sent", "to": to, "subject": subject}
        if name == "outlook_create_event":
            subject = _required(args.get("subject"), "Event title", 255)
            start, end = _required(args.get("start"), "Start time", 100), _required(args.get("end"), "End time", 100)
            timezone_name = _required(args.get("timezone"), "Timezone", 100)
            event = {"subject": subject, "start": {"dateTime": start, "timeZone": timezone_name}, "end": {"dateTime": end, "timeZone": timezone_name}}
            if args.get("location"): event["location"] = {"displayName": str(args["location"])[:255]}
            if args.get("attendee"): event["attendees"] = [{"emailAddress": {"address": str(args["attendee"])[:320]}, "type": "required"}]
            result = await self.request(user_id, "outlook", "POST", "me/events", body=event)
            return {"type": "outlook_event_created", "item": _event(result)}
        raise MicrosoftError("That Microsoft write action is not available.")


def _chat(x: dict[str, Any]) -> dict[str, Any]:
    return {"id": x.get("id"), "topic": x.get("topic") or "Chat", "chat_type": x.get("chatType"), "updated": x.get("lastUpdatedDateTime"), "preview": _message(x.get("lastMessagePreview") or {}).get("content", ""), "members": [m.get("displayName", "") for m in (x.get("members") or [])[:8]]}

def _message(x: dict[str, Any]) -> dict[str, Any]:
    body = x.get("body") or {}
    return {"id": x.get("id"), "content": _plain_html(str(body.get("content", "")))[:4000], "sender": ((x.get("from") or {}).get("user") or {}).get("displayName", "Unknown"), "created": x.get("createdDateTime"), "chat_id": x.get("chatId")}

def _mail(x: dict[str, Any], include_body: bool = False) -> dict[str, Any]:
    out = {"id": x.get("id"), "subject": x.get("subject") or "(No subject)", "from": ((x.get("from") or {}).get("emailAddress") or {}).get("name", ""), "from_address": ((x.get("from") or {}).get("emailAddress") or {}).get("address", ""), "received": x.get("receivedDateTime"), "preview": x.get("bodyPreview", ""), "is_read": x.get("isRead"), "url": x.get("webLink")}
    if include_body: out["body"] = _plain_html(str((x.get("body") or {}).get("content", "")))[:8000]
    return out

def _event(x: dict[str, Any]) -> dict[str, Any]:
    return {"id": x.get("id"), "subject": x.get("subject"), "start": (x.get("start") or {}).get("dateTime"), "end": (x.get("end") or {}).get("dateTime"), "timezone": (x.get("start") or {}).get("timeZone"), "location": ((x.get("location") or {}).get("displayName")), "organizer": ((x.get("organizer") or {}).get("emailAddress") or {}).get("name"), "url": x.get("webLink")}

def _plain_html(value: str) -> str:
    import re
    return re.sub(r"<[^>]+>", " ", value).replace("&nbsp;", " ").replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">").strip()

def _required(value: Any, label: str, limit: int) -> str:
    text = str(value or "").strip()
    if not text or len(text) > limit: raise MicrosoftError(f"{label} is required and must be under {limit} characters.")
    return text

def _aes_gcm():
    try:
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    except ImportError as exc:
        raise MicrosoftError("Install the backend dependencies with `pip install -r requirements.txt` before connecting Microsoft 365.") from exc
    return AESGCM
