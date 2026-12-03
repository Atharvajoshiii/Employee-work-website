from __future__ import annotations

from datetime import datetime, timezone
from typing import Any
from uuid import UUID

from app.services.supabase_store import SupabaseStore


class PersonalAgentService:
    """User-scoped Notes and Reminder tools backed by Supabase."""

    def __init__(self, store: SupabaseStore):
        self.store = store

    async def run(self, user_id: str, name: str, args: dict[str, Any]) -> dict[str, Any]:
        if name == "notes_create":
            title = _required_text(args.get("title"), "A note title is required.", 180)
            body = _required_text(args.get("body"), "Note content is required.", 12000)
            rows = await self.store.request("POST", "notes", params={"select": "id,title,body,created_at,updated_at"}, json_body={"user_id": user_id, "title": title, "body": body}, prefer="return=representation")
            return {"type": "note", "item": rows[0]}
        if name == "notes_search":
            query = str(args.get("query") or "").strip()
            params = {"user_id": f"eq.{user_id}", "select": "id,title,body,created_at,updated_at", "order": "updated_at.desc", "limit": "20"}
            if query:
                escaped = query.replace("%", "\\%").replace("_", "\\_").replace(",", "\\,")
                params["or"] = f"(title.ilike.*{escaped}*,body.ilike.*{escaped}*)"
            rows = await self.store.request("GET", "notes", params=params)
            return {"type": "notes", "items": rows or [], "query": query}
        if name == "notes_update":
            note_id = _uuid(args.get("note_id"))
            body = {k: str(args[k]).strip() for k in ("title", "body") if args.get(k) is not None}
            if not body:
                raise ValueError("Provide a new title or note content to update.")
            if "title" in body:
                body["title"] = _required_text(body["title"], "A note title cannot be empty.", 180)
            if "body" in body:
                body["body"] = _required_text(body["body"], "Note content cannot be empty.", 12000)
            body["updated_at"] = datetime.now(timezone.utc).isoformat()
            rows = await self.store.request("PATCH", "notes", params={"id": f"eq.{note_id}", "user_id": f"eq.{user_id}", "select": "id,title,body,created_at,updated_at"}, json_body=body, prefer="return=representation")
            if not rows:
                raise ValueError("I couldn’t find that note in your PinePal account.")
            return {"type": "note", "item": rows[0]}
        if name == "reminders_create":
            title = _required_text(args.get("title"), "A reminder title is required.", 300)
            due_at = _parse_future(args.get("due_at"))
            rows = await self.store.request("POST", "reminders", params={"select": "id,title,due_at,details,completed_at,created_at"}, json_body={"user_id": user_id, "title": title, "details": str(args.get("details") or "").strip() or None, "due_at": due_at}, prefer="return=representation")
            return {"type": "reminder", "item": rows[0]}
        if name == "reminders_list":
            rows = await self.store.request("GET", "reminders", params={"user_id": f"eq.{user_id}", "completed_at": "is.null", "select": "id,title,due_at,details,completed_at,created_at", "order": "due_at.asc", "limit": "30"})
            return {"type": "reminders", "items": rows or []}
        if name == "reminders_complete":
            reminder_id = _uuid(args.get("reminder_id"))
            rows = await self.store.request("PATCH", "reminders", params={"id": f"eq.{reminder_id}", "user_id": f"eq.{user_id}", "completed_at": "is.null", "select": "id,title,due_at,details,completed_at,created_at"}, json_body={"completed_at": datetime.now(timezone.utc).isoformat()}, prefer="return=representation")
            if not rows:
                raise ValueError("I couldn’t find an active reminder with that ID.")
            return {"type": "reminder", "item": rows[0]}
        raise ValueError("That personal assistant action is not available.")


def _required_text(value: Any, error: str, limit: int) -> str:
    result = str(value or "").strip()
    if not result:
        raise ValueError(error)
    if len(result) > limit:
        raise ValueError(f"Keep this text under {limit} characters.")
    return result


def _uuid(value: Any) -> str:
    try:
        return str(UUID(str(value)))
    except (ValueError, TypeError, AttributeError) as exc:
        raise ValueError("I need a valid note or reminder ID to update it.") from exc


def _parse_future(value: Any) -> str:
    try:
        due = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
        if due.tzinfo is None:
            raise ValueError
        due = due.astimezone(timezone.utc)
    except (ValueError, TypeError) as exc:
        raise ValueError("Give me a reminder time with a date, time, and timezone.") from exc
    if due <= datetime.now(timezone.utc):
        raise ValueError("That reminder time is in the past. Choose a future time.")
    return due.isoformat()
