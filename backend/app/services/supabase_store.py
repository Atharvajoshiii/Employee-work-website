from __future__ import annotations

from typing import Any
from urllib.parse import quote

import httpx

from app.core.config import Settings


class SupabaseStoreError(RuntimeError):
    pass


class SupabaseStore:
    """Narrow server-side PostgREST adapter; secret keys are sent only as apikey."""

    def __init__(self, settings: Settings):
        self.base_url = (settings.supabase_url or "").rstrip("/")
        self.publishable_key = settings.supabase_publishable_key or ""
        self.secret_key = settings.supabase_secret_key.get_secret_value() if settings.supabase_secret_key else ""

    def require_config(self) -> None:
        if not self.base_url or not self.publishable_key or not self.secret_key:
            raise SupabaseStoreError("Supabase server configuration is incomplete.")

    async def create_anonymous_session(self) -> dict[str, Any]:
        self.require_config()
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(
                f"{self.base_url}/auth/v1/signup",
                headers={"apikey": self.publishable_key, "Content-Type": "application/json"},
                json={"data": {}},
            )
        if response.is_error:
            raise SupabaseStoreError(_safe_auth_error(response))
        data = response.json()
        if not data.get("access_token") or not data.get("refresh_token"):
            raise SupabaseStoreError("Supabase did not return a sign-in session. Check that anonymous sign-ins are enabled.")
        return data

    async def refresh_session(self, refresh_token: str) -> dict[str, Any]:
        self.require_config()
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(
                f"{self.base_url}/auth/v1/token?grant_type=refresh_token",
                headers={"apikey": self.publishable_key, "Content-Type": "application/json"},
                json={"refresh_token": refresh_token},
            )
        if response.is_error:
            raise SupabaseStoreError("Your app session expired. Please reopen the app to sign in again.")
        return response.json()

    async def user_id_for_access_token(self, access_token: str) -> str:
        self.require_config()
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.get(
                f"{self.base_url}/auth/v1/user",
                headers={"apikey": self.publishable_key, "Authorization": f"Bearer {access_token}"},
            )
        if response.is_error:
            raise SupabaseStoreError("Your session is no longer valid. Reopen the app and try again.")
        user_id = response.json().get("id")
        if not user_id:
            raise SupabaseStoreError("Supabase did not identify the signed-in user.")
        return user_id

    async def request(
        self,
        method: str,
        table: str,
        *,
        params: dict[str, str] | None = None,
        json_body: Any = None,
        prefer: str | None = None,
    ) -> Any:
        self.require_config()
        headers = {"apikey": self.secret_key, "Content-Type": "application/json", "Accept": "application/json"}
        if prefer:
            headers["Prefer"] = prefer
        try:
            async with httpx.AsyncClient(timeout=20) as client:
                response = await client.request(
                    method,
                    f"{self.base_url}/rest/v1/{quote(table)}",
                    headers=headers,
                    params=params,
                    json=json_body,
                )
        except httpx.HTTPError as exc:
            raise SupabaseStoreError("Supabase is unreachable right now. Please try again.") from exc
        if response.is_error:
            # Keep database details and credentials out of client-facing errors/logs.
            raise SupabaseStoreError("Supabase could not complete a secure data operation.")
        if not response.content:
            return None
        return response.json()

    async def rpc(self, function: str, *, json_body: dict[str, Any]) -> Any:
        """Call a server-only Postgres RPC using the Supabase secret key."""
        self.require_config()
        headers = {"apikey": self.secret_key, "Content-Type": "application/json", "Accept": "application/json"}
        try:
            async with httpx.AsyncClient(timeout=20) as client:
                response = await client.post(
                    f"{self.base_url}/rest/v1/rpc/{quote(function)}",
                    headers=headers,
                    json=json_body,
                )
        except httpx.HTTPError as exc:
            raise SupabaseStoreError("Supabase is unreachable right now. Please try again.") from exc
        if response.is_error:
            raise SupabaseStoreError("Supabase could not complete a secure data operation.")
        if not response.content:
            return None
        return response.json()


    async def admin_request(self, method: str, path: str, *, params: dict[str, Any] | None = None, json_body: Any = None) -> Any:
        """Supabase Auth admin API (server-side only): used to provision the fixed persona users."""
        self.require_config()
        headers = {"apikey": self.secret_key, "Content-Type": "application/json", "Accept": "application/json"}
        if self.secret_key.startswith("eyJ"):  # legacy JWT service-role key also needs the bearer header
            headers["Authorization"] = f"Bearer {self.secret_key}"
        try:
            async with httpx.AsyncClient(timeout=20) as client:
                response = await client.request(method, f"{self.base_url}/auth/v1/admin/{path.lstrip('/')}", headers=headers, params=params, json=json_body)
        except httpx.HTTPError as exc:
            raise SupabaseStoreError("Supabase is unreachable right now. Please try again.") from exc
        if response.is_error:
            raise SupabaseStoreError("Supabase could not complete a secure account operation.")
        return response.json() if response.content else None


def _safe_auth_error(response: httpx.Response) -> str:
    try:
        payload = response.json()
        text = str(payload.get("msg") or payload.get("message") or payload.get("error_description") or "")
        if "anonymous" in text.lower() and ("disabled" in text.lower() or "enable" in text.lower()):
            return "Anonymous sign-in is disabled for the PinePal Supabase project. Enable it under Authentication → Providers → Anonymous."
    except ValueError:
        pass
    return "PinePal could not create a secure app session. Please try again."
