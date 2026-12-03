from __future__ import annotations

import asyncio
from datetime import datetime, timezone
from uuid import uuid4
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from fastapi import APIRouter, Header, HTTPException, Query

from app.api.jira_agent import current_user_id, store
from app.core.persona import PERSONAS, current_persona
from app.core.config import get_settings
from app.services.daily_briefing import DailyBriefingService
from app.services.supabase_store import SupabaseStoreError

router = APIRouter(prefix="/api/v1/daily-briefing", tags=["Daily briefing"])
briefing_service = DailyBriefingService(get_settings(), store)


@router.post("/today")
async def ensure_today_briefing(
    tz: str = Query(default="UTC", min_length=1, max_length=80),
    authorization: str | None = Header(default=None),
) -> dict:
    """Return today's saved profile briefing or create it on the profile's first workspace open."""
    persona = current_persona()
    if persona not in PERSONAS:
        raise HTTPException(status_code=400, detail="Choose a profile to load the daily overview.")
    try:
        zone = ZoneInfo(tz)
    except (ZoneInfoNotFoundError, ValueError):
        raise HTTPException(status_code=422, detail="Use a valid time zone, such as Asia/Calcutta.") from None

    user_id = await current_user_id(authorization)
    local_date = datetime.now(zone).date()
    claim_token = uuid4()
    try:
        claimed = await store.rpc(
            "claim_daily_briefing",
            json_body={
                "p_user_id": user_id,
                "p_local_date": local_date.isoformat(),
                "p_timezone": tz,
                "p_claim_token": str(claim_token),
            },
        )
    except SupabaseStoreError as exc:
        raise HTTPException(
            status_code=503,
            detail="Daily overview storage is not ready. Apply backend/sql/daily_briefings.sql in Supabase, then retry.",
        ) from exc

    row = claimed[0] if isinstance(claimed, list) and claimed else claimed if isinstance(claimed, dict) else None
    if not row:
        raise HTTPException(status_code=503, detail="Could not reserve today's daily overview. Please retry.")
    if row.get("status") == "ready" and isinstance(row.get("briefing"), dict):
        return row["briefing"]

    if str(row.get("claim_token")) != str(claim_token):
        # Another tab/request is generating this profile's briefing. Wait briefly for its saved result.
        for _ in range(12):
            await asyncio.sleep(1)
            try:
                rows = await store.request(
                    "GET", "daily_briefings",
                    params={
                        "user_id": f"eq.{user_id}", "local_date": f"eq.{local_date.isoformat()}",
                        "select": "status,briefing", "limit": "1",
                    },
                )
            except SupabaseStoreError:
                break
            if rows and rows[0].get("status") == "ready" and isinstance(rows[0].get("briefing"), dict):
                return rows[0]["briefing"]
        return {"status": "generating", "retry_after_seconds": 2, "date": local_date.isoformat()}

    try:
        briefing = await briefing_service.build(
            user_id=user_id,
            persona=persona,
            profile=PERSONAS[persona],
            local_date=local_date,
            tz_name=tz,
        )
        saved = await store.request(
            "PATCH", "daily_briefings",
            params={
                "id": f"eq.{row['id']}", "user_id": f"eq.{user_id}",
                "claim_token": f"eq.{claim_token}", "status": "eq.generating",
                "select": "id",
            },
            json_body={
                "status": "ready",
                "briefing": briefing,
                "generated_at": datetime.now(timezone.utc).isoformat(),
                "lease_expires_at": datetime.now(timezone.utc).isoformat(),
            },
            prefer="return=representation",
        )
        if not saved:
            raise SupabaseStoreError("The daily overview generation claim expired before it could be saved.")
        return briefing
    except HTTPException:
        raise
    except Exception as exc:
        # Expire this claim so the next workspace open can retry.
        try:
            await store.request(
                "PATCH", "daily_briefings",
                params={"id": f"eq.{row['id']}", "claim_token": f"eq.{claim_token}", "status": "eq.generating"},
                json_body={"lease_expires_at": datetime.now(timezone.utc).isoformat()},
                prefer="return=minimal",
            )
        except SupabaseStoreError:
            pass
        if isinstance(exc, SupabaseStoreError):
            raise HTTPException(status_code=503, detail="Could not save today's daily overview. Please retry.") from exc
        raise HTTPException(status_code=502, detail="Could not prepare today's daily overview. Please retry.") from exc
