from __future__ import annotations

from typing import Any, Literal

from fastapi import APIRouter, Header, HTTPException, Query
from pydantic import BaseModel, Field

from app.api.jira_agent import _create_microsoft_pending_action, current_user_id, servicenow, settings
from app.core.persona import current_persona
from app.services.servicenow import ServiceNowError, validate_approval_ids
from app.services.supabase_store import SupabaseStoreError

router = APIRouter(prefix="/api/v1/servicenow", tags=["ServiceNow"])


class DecisionRequest(BaseModel):
    decision: Literal["approved", "rejected"]
    approval_ids: list[str] = Field(min_length=1, max_length=25)
    comment: str | None = Field(default=None, max_length=500)


def persona_servicenow_user(persona: str | None) -> str | None:
    """The ServiceNow user name configured for a profile, if any."""
    return {
        "developer": settings.servicenow_user_developer,
        "product-owner": settings.servicenow_user_product_owner,
        "tech-lead": settings.servicenow_user_tech_lead,
    }.get(persona or "")


async def _read(name: str, args: dict[str, Any], authorization: str | None) -> dict[str, Any]:
    await current_user_id(authorization)
    try:
        return await servicenow.run_read_tool(name, args)
    except ServiceNowError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.get("/status")
async def servicenow_status(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    await current_user_id(authorization)
    return servicenow.status()


@router.get("/approvals")
async def list_approvals(
    state: str = "requested",
    approver: str | None = None,
    limit: int = Query(default=8, ge=1, le=25),
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    """Response: {"type":"servicenow_approvals","state":str,"items":[{id,state,approver,for,due,comments,created}]}

    With no `approver`, the selected profile's configured ServiceNow user (if any) scopes the list.
    """
    approver = approver or persona_servicenow_user(current_persona())
    return await _read("servicenow_list_approvals", {"state": state, "approver": approver, "limit": limit}, authorization)


@router.get("/requests")
async def list_requests(
    state: str | None = None,
    query: str | None = None,
    limit: int = Query(default=8, ge=1, le=25),
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    """Response: {"type":"servicenow_requests","items":[{id,number,summary,state,approval,stage,requested_for,opened,price}]}"""
    return await _read("servicenow_list_requests", {"state": state, "query": query, "limit": limit}, authorization)


@router.get("/requests/{number}")
async def get_request(number: str, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    """Response: {"type":"servicenow_request","item":{...request fields, description, items:[...]}}"""
    return await _read("servicenow_get_request", {"number": number}, authorization)


@router.post("/approvals/decision")
async def propose_decision(body: DecisionRequest, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    """Propose approving or rejecting approvals. Nothing changes in ServiceNow yet.

    Returns the same shape as the chat `approval_required` event:
    {"id","action":"servicenow_decide_approvals","arguments":{...},"project_key":"ServiceNow","expires_at"}.
    Confirm with POST /api/v1/jira/actions/{id}/approve, or discard with DELETE /api/v1/jira/actions/{id}.
    """
    user_id = await current_user_id(authorization)
    if not servicenow.configured():
        raise HTTPException(status_code=503, detail="ServiceNow is not configured on the backend.")
    try:
        arguments = {
            "decision": body.decision,
            "approval_ids": validate_approval_ids(body.approval_ids),
            "comment": body.comment,
        }
        return await _create_microsoft_pending_action(user_id, "servicenow_decide_approvals", arguments, None, project_key="ServiceNow")
    except ServiceNowError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except SupabaseStoreError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
