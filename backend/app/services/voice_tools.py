"""Shared voice tools: how a voice session reaches the user's apps.

Used by the Azure voice relay. The quick tools call an app directly; `ask_pinepal` runs the normal agent
(ServiceNow, Jira board, Outlook, Teams, notes, reminders, approvals); `respond_to_proposal` confirms or cancels
the change that was just proposed in this voice session.
"""
from __future__ import annotations

import json
import time
from collections import deque
from datetime import datetime, timedelta, timezone
from typing import Any, AsyncIterator
from uuid import UUID
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from fastapi import HTTPException

from app.api.jira_agent import (
    ChatMessage,
    ChatRequest,
    _approve_action_for_user,
    _cancel_action_for_user,
    chat_stream,
    microsoft,
    personal_agents,
    servicenow,
    voice_pending_action,
)
from app.api.servicenow import persona_servicenow_user
from app.core.persona import current_persona
from app.services.microsoft_graph import MicrosoftError
from app.services.servicenow import ServiceNowError
from app.services.supabase_store import SupabaseStoreError

# Result events that render as native cards on the user's screen.
_CARD_EVENTS = {
    "connection_required", "microsoft_connection_required", "jira_result", "personal_result", "microsoft_result",
    "servicenow_result", "meeting_briefing", "architecture_summary", "sprint_plan", "sprint_allocations",
    "daily_reflection", "tomorrow_priorities", "priorities", "appointment_pto", "handover", "approval_required",
}

_APPROVAL_LABELS = {
    "jira_create_issue": "create a Jira issue",
    "jira_update_issue": "update a Jira issue",
    "jira_assign_issue": "change a Jira assignment",
    "jira_add_comment": "add a Jira comment",
    "jira_transition_issue": "change a Jira issue status",
    "teams_send_message": "send a Teams message",
    "outlook_send_mail": "send an Outlook email",
    "outlook_create_event": "create an Outlook calendar event",
    "servicenow_decide_approvals": "approve or reject ServiceNow approvals",
}


def _approval_prompt(pending: dict[str, Any]) -> str:
    action = pending.get("action", "this change")
    arguments = pending.get("arguments") if isinstance(pending.get("arguments"), dict) else {}
    summary = arguments.get("summary") or arguments.get("subject") or arguments.get("issue_key") or arguments.get("title")
    details = f": {str(summary)[:220]}" if summary else ""
    return (
        f"I’ve prepared the request to {_APPROVAL_LABELS.get(action, 'apply this change')}{details}. "
        "Say confirm to apply this exact change, or cancel to discard it."
    )


def _approval_result_text(result: dict[str, Any]) -> str:
    payload = result.get("result") if isinstance(result, dict) else None
    if isinstance(payload, dict):
        key = payload.get("key") or payload.get("id")
        if isinstance(key, str) and key:
            return f"Done. The approved change was completed: {key}."
    return "Done. The approved change was completed."


# Short per-session memory so follow-ups ("approve the first one") keep their context.
_HISTORY_TURNS = 6
_history: dict[str, tuple[float, deque[tuple[str, str]]]] = {}


def _remember(session_id: str, user_text: str, assistant_text: str) -> None:
    now = time.monotonic()
    for sid in [s for s, (ts, _) in _history.items() if now - ts > 3600]:
        _history.pop(sid, None)
    _, turns = _history.get(session_id, (now, deque(maxlen=_HISTORY_TURNS * 2)))
    turns.extend([("user", user_text), ("assistant", assistant_text)])
    _history[session_id] = (now, turns)


def _recall(session_id: str) -> list[ChatMessage]:
    _, turns = _history.get(session_id, (0.0, deque()))
    return [ChatMessage(role=role, content=text[:2000]) for role, text in turns if text.strip()]


async def _sse_events(response: Any) -> AsyncIterator[tuple[str, dict[str, Any]]]:
    """Parse the orchestrator's SSE stream into (event, data) pairs."""
    event, data = "message", []
    async for raw in response.body_iterator:
        text = raw.decode("utf-8") if isinstance(raw, bytes) else str(raw)
        for line in text.splitlines():
            if not line:
                if data:
                    try:
                        yield event, json.loads("\n".join(data))
                    except ValueError:
                        pass
                event, data = "message", []
            elif line.startswith("event:"):
                event = line.removeprefix("event:").strip()
            elif line.startswith("data:"):
                data.append(line.removeprefix("data:").strip())
    if data:
        try:
            yield event, json.loads("\n".join(data))
        except ValueError:
            pass


# Result events that carry their data in the card. For voice we answer from the card right away instead of
# waiting for the orchestrator to write a prose summary: the Realtime model speaks the summary itself.
_FAST_RESULT_EVENTS = {"servicenow_result", "jira_result", "microsoft_result", "personal_result"}


def _clip(value: Any, n: int = 90) -> str:
    text = " ".join(str(value or "").split())
    return text if len(text) <= n else text[: n - 1] + "…"


def _lines(items: list[dict[str, Any]], fmt, limit: int = 6) -> str:
    shown = [fmt(item) for item in items[:limit]]
    more = f" (and {len(items) - limit} more)" if len(items) > limit else ""
    return "\n".join(f"{i + 1}. {line}" for i, line in enumerate(shown)) + more


def _zone(tz: str) -> Any:
    try:
        return ZoneInfo(tz)
    except (ZoneInfoNotFoundError, ValueError):
        return timezone.utc


def _local_time(event: dict[str, Any], tz: str) -> str:
    """Graph returns event times in UTC by default; say them in the user's own time zone."""
    raw = str(event.get("start") or "")[:19]
    try:
        moment = datetime.fromisoformat(raw)
    except ValueError:
        return raw[11:16] or "an unknown time"
    return moment.replace(tzinfo=timezone.utc).astimezone(_zone(tz)).strftime("%I:%M %p").lstrip("0")


def summarize_card(event: str, data: dict[str, Any], tz: str = "UTC") -> str | None:
    """A compact factual summary of a result card, with ids in brackets for follow-up actions."""
    kind = data.get("type")
    items = data.get("items") if isinstance(data.get("items"), list) else []
    item = data.get("item") if isinstance(data.get("item"), dict) else {}
    if event == "servicenow_result":
        if kind == "servicenow_approvals":
            if not items:
                return "There are no approvals matching that."
            return f"{len(items)} {data.get('state', '')} ServiceNow approvals:\n" + _lines(
                items, lambda a: f"{_clip(a.get('for') or 'Approval')} for approver {_clip(a.get('approver'))}, due {_clip(a.get('due')) or 'n/a'} [id {a.get('id')}]"
            )
        if kind == "servicenow_requests":
            if not items:
                return "No ServiceNow requests matched."
            return f"{len(items)} ServiceNow requests:\n" + _lines(items, lambda r: f"{r.get('number')} {_clip(r.get('summary'))}: {_clip(r.get('state'))}, approval {_clip(r.get('approval'))}")
        if kind == "servicenow_request":
            return f"Request {item.get('number')} {_clip(item.get('summary'))}: state {_clip(item.get('state'))}, approval {_clip(item.get('approval'))}, price {_clip(item.get('price'))}, {len(item.get('items') or [])} items."
    if event == "jira_result":
        if kind == "issues":
            return (f"{len(items)} Jira issues:\n" + _lines(items, lambda i: f"{i.get('key')} {_clip(i.get('summary'))} [{_clip(i.get('status'))}, {_clip(i.get('assignee'))}]")) if items else "No Jira issues matched."
        if kind == "board":
            issues = item.get("issues") or []
            return f"{_clip(item.get('title'))}: {_clip(item.get('summary'), 160)}\n" + _lines(issues, lambda i: f"{i.get('key')} {_clip(i.get('summary'))} [{_clip(i.get('status'))}, {_clip(i.get('assignee')) or 'unassigned'}]")
        if kind == "issue":
            return f"{item.get('key')} {_clip(item.get('summary'), 140)}: status {_clip(item.get('status'))}, assignee {_clip(item.get('assignee'))}, priority {_clip(item.get('priority'))}."
        if kind == "project":
            return f"Jira project {item.get('name')}: {_clip(item.get('description'), 160)}"
    if event == "microsoft_result":
        if kind == "teams_chats":
            return (f"{len(items)} recent Teams chats:\n" + _lines(items, lambda c: f"{_clip(c.get('topic'))}: {_clip(c.get('preview'))} [id {c.get('id')}]")) if items else "No recent Teams chats."
        if kind == "teams_messages":
            return (f"{len(items)} Teams messages:\n" + _lines(items, lambda m: f"{_clip(m.get('sender'))}: {_clip(m.get('content'), 110)}")) if items else "No Teams messages found."
        if kind == "outlook_messages":
            return (f"{len(items)} emails:\n" + _lines(items, lambda m: f"{'unread ' if not m.get('is_read') else ''}from {_clip(m.get('from'))}: {_clip(m.get('subject'))} [id {m.get('id')}]")) if items else "No emails matched."
        if kind == "outlook_message":
            return f"Email from {_clip(item.get('from'))}, subject {_clip(item.get('subject'))}: {_clip(item.get('body') or item.get('preview'), 400)}"
        if kind == "outlook_events":
            return (f"{len(items)} calendar events:\n" + _lines(items, lambda e: f"{_clip(e.get('subject'))} at {_local_time(e, tz)}", 8)) if items else "There are no calendar events in that period."
        if kind == "outlook_folders":
            return f"{len(items)} mail folders."
    if event == "personal_result":
        if kind == "note":
            return f"Saved the note “{_clip(item.get('title'))}”."
        if kind == "notes":
            return (f"{len(items)} notes:\n" + _lines(items, lambda n: f"{_clip(n.get('title'))} [id {n.get('id')}]")) if items else "No notes found."
        if kind == "reminder":
            return f"Reminder “{_clip(item.get('title'))}”, due {_clip(item.get('due_at'))}, {'completed' if item.get('completed_at') else 'active'}."
        if kind == "reminders":
            return (f"{len(items)} active reminders:\n" + _lines(items, lambda r: f"{_clip(r.get('title'))} due {_clip(r.get('due_at'))} [id {r.get('id')}]")) if items else "You have no active reminders."
    return None


async def _ask(identity: dict[str, str], voice_token: str, request: str, tz: str, app: str | None = None) -> dict[str, Any]:
    request = request.strip()[:1000]
    if not request:
        return {"output": "I didn’t catch what to look up. Could you say that again?", "cards": []}
    internal = ChatRequest(
        message=request, history=_recall(identity["session_id"]), timezone=tz, voice=True, voice_session_id=identity["session_id"],
        route_hint=app if isinstance(app, str) else None,
    )
    text_parts: list[str] = []
    cards: list[dict[str, Any]] = []
    awaiting_confirmation = False
    response = None
    try:
        response = await chat_stream(internal, None, voice_token)
        async for event, payload in _sse_events(response):
            if event in _CARD_EVENTS:
                cards.append({"event": event, "data": payload})
            if event == "text_delta" and isinstance(payload.get("text"), str):
                text_parts.append(payload["text"])
            elif event == "approval_required":
                awaiting_confirmation = True
                text_parts = [_approval_prompt(payload)]  # the exact proposal replaces any chatter
            elif event == "error" and isinstance(payload.get("message"), str):
                text_parts = [payload["message"]]
            elif event in _FAST_RESULT_EVENTS:
                summary = summarize_card(event, payload, tz)
                if summary:
                    # Answer now; skip the orchestrator's prose pass (the Realtime model will speak this).
                    text_parts = [summary]
                    break
    except HTTPException as exc:
        return {"output": exc.detail if isinstance(exc.detail, str) else "I couldn’t finish that request.", "cards": []}
    except Exception:
        # Never leak provider payloads or internals into speech.
        return {"output": "I couldn’t finish that request. Please try again.", "cards": []}
    finally:
        if response is not None:
            try:
                await response.body_iterator.aclose()  # stop the orchestrator if we returned early
            except Exception:
                pass

    text = "".join(text_parts).strip() or ("The details are on your screen." if cards else "I didn’t find anything for that.")
    _remember(identity["session_id"], request, text)
    return {"output": text, "cards": cards, "awaiting_confirmation": awaiting_confirmation}


_DIRECT_TOOLS = {"get_servicenow_approvals", "get_servicenow_requests", "get_calendar_today", "get_reminders"}

# ── show_ui: the voice agent sends structured JSON for the screen while it speaks ───────────────────────────────
# The spoken answer stays plain speech. The agent also calls `show_ui` with the same facts as JSON; we validate it here
# and forward it to the browser as a `ui_component` card, which the frontend draws as a schedule, list or summary.

_UI_TYPES = {"schedule", "list", "summary"}
_UI_TONES = {"good", "warn", "bad", "info"}
_UI_ITEM_FIELDS = (("subtitle", 160), ("time", 24), ("status", 32), ("owner", 40), ("due", 32), ("tag", 32))
_UI_MAX_ITEMS = 8
_UI_MAX_METRICS = 4


def _ui_text(value: Any, limit: int) -> str | None:
    """Plain, single-line, length-capped text; anything that isn't a string or number is dropped."""
    if isinstance(value, bool) or not isinstance(value, (str, int, float)):
        return None
    text = " ".join(str(value).split())[:limit]
    return text or None


def _ui_list(args: dict[str, Any], key: str) -> list[Any]:
    """A list the model sent either as a real array or, for tool editors without nested types, as a JSON string
    under `key` or `<key>_json`."""
    value = args.get(key)
    if value is None:
        value = args.get(f"{key}_json")
    if isinstance(value, str):
        try:
            value = json.loads(value)
        except ValueError:
            return []
    return value if isinstance(value, list) else []


def sanitize_ui(args: dict[str, Any]) -> dict[str, Any] | None:
    """Whitelist and clip what the model sent, so only a known shape ever reaches the browser. None if nothing is usable."""
    kind = args.get("type") if args.get("type") in _UI_TYPES else "list"

    items: list[dict[str, Any]] = []
    for raw in _ui_list(args, "items")[:_UI_MAX_ITEMS]:
        if not isinstance(raw, dict):
            continue
        title = _ui_text(raw.get("title"), 120)
        if not title:
            continue
        item: dict[str, Any] = {"title": title}
        for key, limit in _UI_ITEM_FIELDS:
            value = _ui_text(raw.get(key), limit)
            if value:
                item[key] = value
        if raw.get("tone") in _UI_TONES:
            item["tone"] = raw["tone"]
        items.append(item)

    metrics: list[dict[str, Any]] = []
    for raw in _ui_list(args, "metrics")[:_UI_MAX_METRICS]:
        if not isinstance(raw, dict):
            continue
        label, value = _ui_text(raw.get("label"), 40), _ui_text(raw.get("value"), 24)
        if not label or not value:
            continue
        metric: dict[str, Any] = {"label": label, "value": value}
        if raw.get("tone") in _UI_TONES:
            metric["tone"] = raw["tone"]
        metrics.append(metric)

    if not items and not metrics:
        return None
    data: dict[str, Any] = {"type": kind, "title": _ui_text(args.get("title"), 80) or "Details", "items": items, "metrics": metrics}
    for key, limit in (("subtitle", 120), ("note", 200)):
        value = _ui_text(args.get(key), limit)
        if value:
            data[key] = value
    return data


def show_ui(args: Any) -> dict[str, Any]:
    """Tool handler: no data lookup, just validate the model's JSON and hand it to the browser as a card."""
    data = sanitize_ui(args if isinstance(args, dict) else {})
    if not data:
        return {"output": "There was nothing to show on screen.", "cards": []}
    return {
        "output": "The details are now on the user's screen. Do not read them out again.",
        "cards": [{"event": "ui_component", "data": data}],
    }


async def _direct(identity: dict[str, str], name: str, args: dict[str, Any], tz: str) -> dict[str, Any]:
    """Fast path for the most common read requests: call the app straight away, with no agent step in between."""
    user_id = identity["user_id"]
    try:
        if name == "get_servicenow_approvals":
            event = "servicenow_result"
            result = await servicenow.run_read_tool(
                "servicenow_list_approvals",
                {"state": str(args.get("state") or "requested"), "approver": persona_servicenow_user(current_persona()), "limit": 10},
            )
        elif name == "get_servicenow_requests":
            event = "servicenow_result"
            result = await servicenow.run_read_tool("servicenow_list_requests", {"state": None, "query": None, "limit": 8})
        elif name == "get_calendar_today":
            if not (await microsoft.status(user_id)).get("outlook"):
                return {
                    "output": "Outlook isn’t connected yet. The user can connect it from the profile menu.",
                    "cards": [{"event": "microsoft_connection_required", "data": {"service": "outlook"}}],
                }
            event = "microsoft_result"
            start = datetime.now(_zone(tz)).replace(hour=0, minute=0, second=0, microsecond=0)
            result = await microsoft.run_read_tool(
                user_id, "outlook_list_calendar",
                {"start": start.isoformat(), "end": (start + timedelta(days=1)).isoformat(), "limit": 15},
            )
        else:  # get_reminders
            event = "personal_result"
            result = await personal_agents.run(user_id, "reminders_list", {})
    except (ServiceNowError, MicrosoftError, SupabaseStoreError, ValueError) as exc:
        return {"output": str(exc), "cards": []}  # these messages are written to be safe to show or say
    except Exception:
        return {"output": "I couldn’t finish that request. Please try again.", "cards": []}
    return {"output": summarize_card(event, result, tz) or "Done.", "cards": [{"event": event, "data": result}]}


async def _respond(identity: dict[str, str], decision: str) -> dict[str, Any]:
    user_id, session_id = identity["user_id"], identity["session_id"]
    pending = await voice_pending_action(user_id, session_id)
    if not pending:
        return {"output": "There’s no change waiting for confirmation.", "cards": []}
    try:
        if decision == "confirm":
            result = await _approve_action_for_user(user_id, UUID(pending["id"]))
            return {"output": _approval_result_text(result), "cards": [], "resolved": {"id": pending["id"], "status": "approved"}}
        await _cancel_action_for_user(user_id, UUID(pending["id"]))
        return {"output": "That change was cancelled.", "cards": [], "resolved": {"id": pending["id"], "status": "cancelled"}}
    except HTTPException as exc:
        return {"output": exc.detail if isinstance(exc.detail, str) else "I couldn’t apply that change.", "cards": []}
