from __future__ import annotations

import asyncio
import secrets

from app.core.persona import PERSONAS
from app.services.supabase_store import SupabaseStore, SupabaseStoreError


class PersonaError(ValueError):
    pass


class PersonaDirectory:
    """Maps a persona key to one fixed Supabase user, creating that user on first use.

    All per-user data (connections, approvals, notes, chat history) hangs off that user id,
    so each profile behaves like its own account without any sign-in.
    """

    def __init__(self, store: SupabaseStore):
        self.store = store
        self._ids: dict[str, str] = {}
        self._lock = asyncio.Lock()

    async def user_id(self, key: str) -> str:
        if key not in PERSONAS:
            raise PersonaError(f"Unknown profile. Choose one of: {', '.join(PERSONAS)}.")
        if key in self._ids:
            return self._ids[key]
        async with self._lock:
            if key not in self._ids:
                self._ids[key] = await self._find_or_create(key)
        return self._ids[key]

    async def _find_or_create(self, key: str) -> str:
        email = PERSONAS[key]["email"]
        page = 1
        while page <= 20:
            data = await self.store.admin_request("GET", "users", params={"page": page, "per_page": 200})
            users = (data or {}).get("users", []) if isinstance(data, dict) else []
            for user in users:
                if str(user.get("email", "")).lower() == email:
                    return user["id"]
            if len(users) < 200:
                break
            page += 1
        created = await self.store.admin_request(
            "POST", "users",
            json_body={"email": email, "password": secrets.token_urlsafe(32), "email_confirm": True, "user_metadata": {"persona": key}},
        )
        if not isinstance(created, dict) or not created.get("id"):
            raise SupabaseStoreError("Supabase did not create the profile account.")
        return created["id"]
