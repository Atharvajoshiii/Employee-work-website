from __future__ import annotations

import asyncio
import json
from typing import Any

import websockets
from fastapi import APIRouter, Header, HTTPException, WebSocket, WebSocketDisconnect

from app.api.jira_agent import current_user_id, personas
from app.services.voice_tools import _DIRECT_TOOLS, _ask, _direct, _respond, show_ui
from app.core.config import get_settings
from app.core.persona import PERSONAS, current_persona, set_persona
from app.core.ratelimit import chat_limiter, voice_limiter
from app.services.azure_voice import AzureVoiceError, AzureVoiceService
from app.services.supabase_store import SupabaseStoreError
from app.services.voice_identity import VoiceIdentityError, issue_voice_identity, verify_voice_identity

router = APIRouter(prefix="/api/v1/voice/azure", tags=["Azure voice"])
settings = get_settings()
azure = AzureVoiceService(settings)

# Once Azure accepts a model name, remember it so later calls skip the fallback attempt.
_working_model: str | None = None

_WORKING_LABELS = {
    "get_servicenow_approvals": "Checking your ServiceNow approvals",
    "get_servicenow_requests": "Looking up your ServiceNow requests",
    "get_calendar_today": "Checking your calendar",
    "get_reminders": "Checking your reminders",
    "respond_to_proposal": "Applying your decision",
    "show_ui": "Preparing the details",
}
_APP_LABELS = {
    "servicenow": "Checking ServiceNow", "jira": "Checking Jira", "outlook": "Checking Outlook",
    "teams": "Checking Teams", "notes": "Checking your notes", "reminders": "Checking your reminders",
}


def _working_label(name: str, arguments: str) -> str:
    if name in _WORKING_LABELS:
        return _WORKING_LABELS[name]
    try:
        app = json.loads(arguments or "{}").get("app")
    except (ValueError, AttributeError):
        app = None
    return _APP_LABELS.get(app or "", "Working on that")


@router.post("/session")
async def create_azure_session(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    """Authorize a browser to open the Azure voice relay (WebSocket). No Azure credential is returned.

    Response: {voice_token, first_name}. Connect to /api/v1/voice/azure/ws?token=&persona=&tz=.
    """
    user_id = await current_user_id(authorization)
    voice_limiter.check(user_id)
    if not azure.configured():
        raise HTTPException(status_code=503, detail="Azure voice isn’t configured on the backend.")
    persona = PERSONAS.get(current_persona() or "")
    try:
        voice_token, _ = issue_voice_identity(settings, user_id)
    except VoiceIdentityError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return {"voice_token": voice_token, "first_name": persona["first_name"] if persona else ""}


class _Relay:
    """Relays one browser call to Azure Voice Live and runs the model's tool calls on the server."""

    def __init__(self, browser: WebSocket, identity: dict[str, str], token: str, persona_key: str, tz: str):
        self.browser = browser
        self.identity = identity
        self.token = token
        self.persona = PERSONAS[persona_key]
        self.tz = tz
        self.upstream: Any = None
        self.pending = 0
        self.tasks: set[asyncio.Task[Any]] = set()

    # ── helpers ──────────────────────────────────────────────────────
    async def to_browser(self, message: dict[str, Any]) -> None:
        try:
            await self.browser.send_text(json.dumps(message, ensure_ascii=False))
        except Exception:
            pass  # the browser is gone; the main loop will notice

    async def to_azure(self, message: dict[str, Any]) -> None:
        await self.upstream.send(json.dumps(message, ensure_ascii=False))

    async def connect(self) -> None:
        """Open the Azure session, trying the configured model name and then the known-good fallback."""
        global _working_model
        candidates = [_working_model] if _working_model else azure.model_candidates()
        last_error = "Azure didn’t accept the voice session."
        for model in candidates:
            upstream = await websockets.connect(azure.upstream_url(model), additional_headers=azure.headers, max_size=None, open_timeout=15)
            first = json.loads(await asyncio.wait_for(upstream.recv(), 15))
            if first.get("type") == "error":
                error = first.get("error") or {}
                await upstream.close()
                if error.get("code") == "invalid_model":
                    last_error = "Azure doesn’t support the configured voice model name."
                    continue
                raise AzureVoiceError(str(error.get("message") or last_error)[:200])
            _working_model = model
            self.upstream = upstream
            return
        raise AzureVoiceError(last_error)

    # ── browser → Azure ──────────────────────────────────────────────
    async def pump_browser(self) -> None:
        while True:
            try:
                message = json.loads(await self.browser.receive_text())
            except WebSocketDisconnect:
                return
            kind = message.get("type")
            if kind == "audio" and isinstance(message.get("data"), str):
                await self.to_azure({"type": "input_audio_buffer.append", "audio": message["data"]})
            elif kind == "greet":
                await self.to_azure({
                    "type": "response.create",
                    "response": {"instructions": f"In English, greet {self.persona['first_name']} warmly in one short sentence and ask how you can help."},
                })
            elif kind == "text" and isinstance(message.get("text"), str):  # typed input into the call (also handy for testing)
                await self.to_azure({
                    "type": "conversation.item.create",
                    "item": {"type": "message", "role": "user", "content": [{"type": "input_text", "text": message["text"][:2000]}]},
                })
                await self.to_azure({"type": "response.create"})
            elif kind == "stop":
                return

    # ── Azure → browser ──────────────────────────────────────────────
    async def pump_azure(self) -> None:
        async for raw in self.upstream:
            event = json.loads(raw)
            kind = event.get("type")
            if kind == "session.updated":
                await self.to_browser({"type": "ready"})
            elif kind == "response.audio.delta":
                await self.to_browser({"type": "audio", "data": event.get("delta", "")})
            elif kind == "input_audio_buffer.speech_started":
                await self.to_browser({"type": "speech_started"})
            elif kind == "conversation.item.input_audio_transcription.completed":
                if str(event.get("transcript", "")).strip():
                    await self.to_browser({"type": "user_text", "text": event["transcript"].strip()})
            elif kind == "response.audio_transcript.done":
                if str(event.get("transcript", "")).strip():
                    await self.to_browser({"type": "assistant_text", "text": event["transcript"].strip()})
            elif kind == "response.done":
                calls = [i for i in (event.get("response") or {}).get("output", []) if i.get("type") == "function_call" and i.get("call_id")]
                if calls:
                    # Run tools in the background so audio and interruptions keep flowing meanwhile.
                    task = asyncio.create_task(self.run_tools(calls))
                    self.tasks.add(task)
                    task.add_done_callback(self.tasks.discard)
            elif kind == "error":
                error = event.get("error") or {}
                await self.to_browser({"type": "error", "message": str(error.get("message") or "The voice session reported an error.")[:240]})

    async def run_tools(self, calls: list[dict[str, Any]]) -> None:
        self.pending += len(calls)
        await self.to_browser({"type": "working", "label": _working_label(calls[0].get("name", ""), calls[0].get("arguments", "{}"))})
        try:
            results = await asyncio.gather(*(self.execute(c) for c in calls))
            for call, result in zip(calls, results):
                if result.get("cards") or result.get("resolved"):
                    await self.to_browser({"type": "cards", "cards": result.get("cards", []), "resolved": result.get("resolved")})
                await self.to_azure({
                    "type": "conversation.item.create",
                    "item": {"type": "function_call_output", "call_id": call["call_id"], "output": str(result.get("output", ""))},
                })
            await self.to_azure({"type": "response.create"})
        except Exception:
            pass  # the call is closing
        finally:
            self.pending = max(0, self.pending - len(calls))
            if self.pending == 0:
                await self.to_browser({"type": "working", "label": None})

    async def execute(self, call: dict[str, Any]) -> dict[str, Any]:
        name, raw_args = str(call.get("name", "")), call.get("arguments", "{}")
        try:
            args = json.loads(raw_args or "{}")
        except ValueError:
            args = {}
        try:
            chat_limiter.check(self.identity["user_id"])
            if name == "show_ui":
                return show_ui(args)  # structured JSON for the screen; the model keeps speaking as normal
            if name in _DIRECT_TOOLS:
                return await _direct(self.identity, name, args, self.tz)
            if name == "ask_pinepal":
                return await _ask(self.identity, self.token, str(args.get("request", "")), self.tz, args.get("app"))
            if name == "respond_to_proposal":
                decision = str(args.get("decision", ""))
                if decision not in {"confirm", "cancel"}:
                    return {"output": "I need a clear confirm or cancel.", "cards": []}
                return await _respond(self.identity, decision)
            return {"output": "That isn’t something I can do.", "cards": []}
        except HTTPException as exc:
            return {"output": exc.detail if isinstance(exc.detail, str) else "I couldn’t finish that request.", "cards": []}
        except Exception:
            return {"output": "I couldn’t finish that request. Please try again.", "cards": []}

    async def run(self) -> None:
        try:
            await self.connect()
            await self.to_azure(azure.session_update(name=self.persona["name"], role=self.persona["role"]))
            pumps = [asyncio.create_task(self.pump_browser()), asyncio.create_task(self.pump_azure())]
            done, pending = await asyncio.wait(pumps, return_when=asyncio.FIRST_COMPLETED)
            for task in pending:
                task.cancel()
            for task in done:
                task.exception()  # mark retrieved; a closed socket is a normal end
        except AzureVoiceError as exc:
            await self.to_browser({"type": "error", "message": str(exc), "fatal": True})
        except Exception:
            await self.to_browser({"type": "error", "message": "The Azure voice connection failed. Please try again.", "fatal": True})
        finally:
            for task in list(self.tasks):
                task.cancel()
            if self.upstream is not None:
                try:
                    await self.upstream.close()
                except Exception:
                    pass


@router.websocket("/ws")
async def azure_voice_socket(browser: WebSocket, token: str = "", persona: str = "", tz: str = "UTC") -> None:
    """Browser ⇄ backend ⇄ Azure Voice Live. Frames are JSON:
    browser→server {type: audio|greet|text|stop}; server→browser {type: ready|audio|speech_started|user_text|assistant_text|working|cards|error}.
    Audio is base64 PCM16, mono, 24 kHz in both directions.
    """
    origin = browser.headers.get("origin")
    if origin and origin not in settings.allowed_origins:
        await browser.close(code=4403)
        return
    if not azure.configured() or persona not in PERSONAS:
        await browser.close(code=4400)
        return
    try:
        identity = verify_voice_identity(settings, token)
        if await personas.user_id(persona) != identity["user_id"]:
            await browser.close(code=4403)  # the token belongs to a different profile
            return
    except (VoiceIdentityError, SupabaseStoreError):
        await browser.close(code=4401)
        return

    set_persona(persona)  # so profile-scoped lookups (e.g. ServiceNow approver) work inside this call
    await browser.accept()
    await _Relay(browser, identity, token, persona, (tz or "UTC")[:80]).run()
    try:
        await browser.close()
    except Exception:
        pass
