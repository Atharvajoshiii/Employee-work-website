from __future__ import annotations

from datetime import datetime, timezone
from typing import Any
from uuid import UUID

from fastapi import APIRouter, Header, HTTPException, Query
from pydantic import BaseModel, Field

from app.api.jira_agent import _approve_action_for_user, _cancel_action_for_user, current_user_id, servicenow, store
from app.api.servicenow import persona_servicenow_user
from app.core.persona import PERSONAS, current_persona, public_persona
from app.services.servicenow import ServiceNowError
from app.services.supabase_store import SupabaseStoreError
from app.services.views import DECISIONS, build_view

router = APIRouter(prefix="/api/v1", tags=["Web app"])

ACTION_LABELS = {
    "jira_create_issue": "Create a Jira issue",
    "jira_update_issue": "Update a Jira issue",
    "jira_assign_issue": "Change a Jira assignment",
    "jira_add_comment": "Add a Jira comment",
    "jira_transition_issue": "Change a Jira issue status",
    "teams_send_message": "Send a Teams message",
    "outlook_send_mail": "Send an Outlook email",
    "outlook_create_event": "Create an Outlook calendar event",
    "servicenow_decide_approvals": "Approve or reject ServiceNow approvals",
}


def _project_key(action_type: str) -> str:
    if action_type.startswith("jira_"):
        return "KAN"
    if action_type.startswith("servicenow_"):
        return "ServiceNow"
    return "Microsoft"


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


# ── profiles ─────────────────────────────────────────────────────────────────────────
@router.get("/personas")
async def list_personas() -> list[dict[str, Any]]:
    """The profiles a user can pick from. No sign-in; send the chosen key as the X-Persona header."""
    return [public_persona(key) for key in PERSONAS]


async def _pending_rows(user_id: str) -> list[dict[str, Any]]:
    rows = await store.request(
        "GET", "jira_pending_actions",
        params={
            "user_id": f"eq.{user_id}", "consumed_at": "is.null", "expires_at": f"gt.{_now_iso()}",
            "select": "id,action_type,payload,expires_at,created_at", "order": "created_at.desc", "limit": "50",
        },
    )
    return rows or []


@router.get("/me")
async def me(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    """The selected profile plus its unread notification count."""
    persona = current_persona()
    if persona not in PERSONAS:
        raise HTTPException(status_code=401 if not persona else 400, detail="Choose a profile to continue.")
    user_id = await current_user_id(authorization)
    try:
        pending = len(await _pending_rows(user_id))
    except SupabaseStoreError:
        pending = 0
    return {**public_persona(persona), "notifications": pending}


# ── notifications and pending approvals ─────────────────────────────────────────────
@router.get("/notifications")
async def notifications(authorization: str | None = Header(default=None)) -> list[dict[str, Any]]:
    user_id = await current_user_id(authorization)
    try:
        rows = await _pending_rows(user_id)
    except SupabaseStoreError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return [
        {
            "id": r["id"],
            "kind": "approval",
            "title": f"Approval required: {ACTION_LABELS.get(r['action_type'], 'Review a change')}",
            "tone": "amber",
            "created_at": r["created_at"],
            "expires_at": r["expires_at"],
        }
        for r in rows
    ]


@router.get("/actions/pending")
async def pending_actions(authorization: str | None = Header(default=None)) -> list[dict[str, Any]]:
    """Proposals waiting for this profile's confirmation. Same shape as the chat `approval_required` event."""
    user_id = await current_user_id(authorization)
    try:
        rows = await _pending_rows(user_id)
    except SupabaseStoreError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    out = []
    for r in rows:
        args = {k: v for k, v in (r.get("payload") or {}).items() if not k.startswith("_")}
        out.append({
            "id": r["id"], "action": r["action_type"], "label": ACTION_LABELS.get(r["action_type"], "Apply a change"),
            "arguments": args, "project_key": _project_key(r["action_type"]), "expires_at": r["expires_at"],
        })
    return out


@router.post("/actions/{action_id}/approve")
async def approve_any_action(action_id: UUID, authorization: str | None = Header(default=None)):
    """Confirm any proposal (Jira, Teams, Outlook, ServiceNow). Replaces /jira/actions/{id}/approve."""
    return await _approve_action_for_user(await current_user_id(authorization), action_id)


@router.delete("/actions/{action_id}", status_code=204)
async def cancel_any_action(action_id: UUID, authorization: str | None = Header(default=None)):
    await _cancel_action_for_user(await current_user_id(authorization), action_id)


class BatchApprove(BaseModel):
    ids: list[UUID] = Field(min_length=1, max_length=25)


@router.post("/actions/approve-batch")
async def approve_batch(body: BatchApprove, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    """Confirm several proposals at once ("Approve all"). One failure does not stop the others."""
    user_id = await current_user_id(authorization)
    results = []
    for action_id in dict.fromkeys(body.ids):
        try:
            outcome = await _approve_action_for_user(user_id, action_id)
            results.append({"id": str(action_id), "ok": True, "result": outcome.get("result")})
        except HTTPException as exc:
            results.append({"id": str(action_id), "ok": False, "error": str(exc.detail)})
    return {"results": results, "approved": sum(1 for r in results if r["ok"]), "failed": sum(1 for r in results if not r["ok"])}


# ── persona views ───────────────────────────────────────────────────────────────────
async def _overlay_live(view: dict[str, Any], persona: str) -> None:
    """Replace demo widgets with live data where a source is connected."""
    if not servicenow.configured():
        return
    for widget in view["widgets"]["items"]:
        if widget["id"] != "servicenow-approvals":
            continue
        try:
            data = await servicenow.run_read_tool(
                "servicenow_list_approvals",
                {"state": "requested", "approver": persona_servicenow_user(persona), "limit": 8},
            )
        except ServiceNowError as exc:
            widget["note"] = str(exc)  # keep the demo content, explain why it isn't live
            return
        items = data["items"]
        widget.update({
            "data_source": "live",
            "title": f"{len(items)} request{'s' if len(items) != 1 else ''}" if items else "No pending approvals",
            "items": [{"id": i["id"], "label": f"{i['for'] or 'Approval'} · {i['approver']}".strip(" ·"), "tone": "aqua", "tag": (i["due"] or "")[:10] or None} for i in items],
            "approval_ids": [i["id"] for i in items],
            "cta": f"Approve all {len(items)}" if items else None,
        })
        if not items:
            widget.pop("cta")
        widget.pop("note", None)


@router.get("/views/{persona}/{view}")
async def get_view(persona: str, view: str, tz: str = Query(default="UTC", max_length=80)) -> dict[str, Any]:
    """Hero, ask bar, widgets, sources and side-panel stats for one persona view.

    `widgets.items[*].type` is one of: task, metric, list, recommendation, live_quote, email_draft, decision.
    """
    try:
        payload = build_view(persona, view, tz)
    except KeyError:
        raise HTTPException(status_code=404, detail="That view does not exist.") from None
    await _overlay_live(payload, persona)
    return payload


# ── decisions ───────────────────────────────────────────────────────────────────────
class DecisionConfirm(BaseModel):
    option_id: str = Field(min_length=1, max_length=40)


def _decision_or_404(decision_id: str) -> dict[str, Any]:
    d = DECISIONS.get(decision_id)
    if not d:
        raise HTTPException(status_code=404, detail="That decision does not exist.")
    return d


@router.get("/decisions/{decision_id}")
async def get_decision(decision_id: str, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    d = _decision_or_404(decision_id)
    user_id = await current_user_id(authorization)
    confirmed = None
    try:
        rows = await store.request(
            "GET", "decision_records",
            params={"user_id": f"eq.{user_id}", "decision_id": f"eq.{decision_id}", "select": "option_id,confirmed_at", "order": "confirmed_at.desc", "limit": "1"},
        )
        confirmed = rows[0] if rows else None
    except SupabaseStoreError:
        pass  # table not installed yet: still return the decision
    return {**{k: v for k, v in d.items() if k != "next_steps"}, "confirmed": confirmed}


@router.post("/decisions/{decision_id}/confirm")
async def confirm_decision(decision_id: str, body: DecisionConfirm, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    """Record the chosen option. The follow-up steps are reported, not performed automatically yet."""
    d = _decision_or_404(decision_id)
    option = next((o for o in d["options"] if o["id"] == body.option_id), None)
    if option is None:
        raise HTTPException(status_code=422, detail="Choose one of the listed options.")
    user_id = await current_user_id(authorization)
    try:
        rows = await store.request(
            "POST", "decision_records",
            json_body={"user_id": user_id, "decision_id": decision_id, "option_id": option["id"]},
            params={"select": "id,confirmed_at"}, prefer="return=representation",
        )
    except SupabaseStoreError as exc:
        raise HTTPException(status_code=503, detail="Decisions can’t be saved yet. Apply backend/sql/web_persona_updates.sql in Supabase.") from exc
    record = rows[0] if rows else {}
    return {
        "decision_id": decision_id, "option_id": option["id"], "title": option["title"], "status": "recorded",
        "confirmed_at": record.get("confirmed_at"), "next_steps": d["next_steps"][option["id"]],
    }
