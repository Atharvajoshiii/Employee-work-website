from __future__ import annotations

import asyncio
import json
from typing import Any

import websockets
from fastapi import APIRouter, Header, HTTPException, WebSocket, WebSocketDisconnect

from app.api.jira_agent import current_user_id, personas
from app.api.voice_azure import _working_label
from app.core.config import get_settings
from app.core.persona import PERSONAS, current_persona, set_persona
from app.core.ratelimit import chat_limiter, voice_limiter
from app.services.elevenlabs_voice import ElevenLabsVoiceError, ElevenLabsVoiceService, pcm_rate
from app.services.supabase_store import SupabaseStoreError
from app.services.voice_identity import VoiceIdentityError, issue_voice_identity, verify_voice_identity
from app.services.voice_tools import _DIRECT_TOOLS, _ask, _direct, _respond, show_ui

router = APIRouter(prefix="/api/v1/voice/elevenlabs", tags=["ElevenLabs voice"])
settings = get_settings()
eleven = ElevenLabsVoiceService(settings)


@router.post("/session")
async def create_elevenlabs_session(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    """Authorize a browser to open the ElevenLabs voice relay (WebSocket). No ElevenLabs credential is returned.

    Response: {voice_token, first_name}. Connect to /api/v1/voice/elevenlabs/ws?token=&persona=&tz=.
    """
    user_id = await current_user_id(authorization)
    voice_limiter.check(user_id)
    if not eleven.configured():
        raise HTTPException(status_code=503, detail="ElevenLabs voice isn’t configured on the backend (ELEVENLABS_API_KEY / ELEVENLABS_AGENT_ID).")
    persona = PERSONAS.get(current_persona() or "")
    try:
        voice_token, _ = issue_voice_identity(settings, user_id)
    except VoiceIdentityError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return {"voice_token": voice_token, "first_name": persona["first_name"] if persona else ""}


class _Relay:
    """Relays one browser call to an ElevenLabs agent and runs the agent's client-tool calls on the server."""

    def __init__(self, browser: WebSocket, identity: dict[str, str], token: str, persona_key: str, tz: str):
        self.browser = browser
        self.identity = identity
        self.token = token
        self.persona = PERSONAS[persona_key]
        self.tz = tz
        self.upstream: Any = None
        self.ready = False
        self.last_interrupt = -1  # audio with an event id at or below this was cut off by an interruption
        self.pending = 0
        self.tasks: set[asyncio.Task[Any]] = set()

    # ── helpers ──────────────────────────────────────────────────────
    async def to_browser(self, message: dict[str, Any]) -> None:
        try:
            await self.browser.send_text(json.dumps(message, ensure_ascii=False))
        except Exception:
            pass  # the browser is gone; the main loop will notice

    async def to_eleven(self, message: dict[str, Any]) -> None:
        await self.upstream.send(json.dumps(message, ensure_ascii=False))

    async def connect(self) -> None:
        """Open the agent session and wait for its metadata (which says which audio formats it uses)."""
        url = await eleven.signed_url()
        self.upstream = await websockets.connect(url, max_size=None, open_timeout=15)
        await self.to_eleven(
            eleven.initiation_message(first_name=self.persona["first_name"], name=self.persona["name"], role=self.persona["role"], tz=self.tz)
        )
        while True:
            event = json.loads(await asyncio.wait_for(self.upstream.recv(), 20))
            kind = event.get("type")
            if kind == "ping":
                await self.to_eleven({"type": "pong", "event_id": (event.get("ping_event") or {}).get("event_id")})
            elif kind == "conversation_initiation_metadata":
                meta = event.get("conversation_initiation_metadata_event") or {}
                await self.to_browser({
                    "type": "ready",
                    "input_rate": pcm_rate(meta.get("user_input_audio_format")),
                    "output_rate": pcm_rate(meta.get("agent_output_audio_format")),
                })
                self.ready = True
                return

    # ── browser → ElevenLabs ─────────────────────────────────────────
    async def pump_browser(self) -> None:
        while True:
            try:
                message = json.loads(await self.browser.receive_text())
            except WebSocketDisconnect:
                return
            kind = message.get("type")
            if kind == "audio" and isinstance(message.get("data"), str):
                await self.to_eleven({"user_audio_chunk": message["data"]})
            elif kind == "text" and isinstance(message.get("text"), str):  # typed input into the call (also handy for testing)
                await self.to_eleven({"type": "user_message", "text": message["text"][:2000]})
            elif kind == "stop":
                return
            # "greet" is ignored: the agent speaks its configured first message on its own.

    # ── ElevenLabs → browser ─────────────────────────────────────────
    async def pump_eleven(self) -> None:
        async for raw in self.upstream:
            event = json.loads(raw)
            kind = event.get("type")
            if kind == "audio":
                audio = event.get("audio_event") or {}
                event_id = audio.get("event_id")
                if isinstance(event_id, int) and event_id <= self.last_interrupt:
                    continue
                if audio.get("audio_base_64"):
                    await self.to_browser({"type": "audio", "data": audio["audio_base_64"]})
            elif kind == "interruption":
                event_id = (event.get("interruption_event") or {}).get("event_id")
                if isinstance(event_id, int):
                    self.last_interrupt = max(self.last_interrupt, event_id)
                await self.to_browser({"type": "speech_started"})
            elif kind == "user_transcript":
                text = str((event.get("user_transcription_event") or {}).get("user_transcript", "")).strip()
                if text:
                    await self.to_browser({"type": "user_text", "text": text})
            elif kind == "agent_response":
                text = str((event.get("agent_response_event") or {}).get("agent_response", "")).strip()
                if text:
                    await self.to_browser({"type": "assistant_text", "text": text})
            elif kind == "ping":
                await self.to_eleven({"type": "pong", "event_id": (event.get("ping_event") or {}).get("event_id")})
            elif kind == "client_tool_call":
                call = event.get("client_tool_call") or {}
                if call.get("tool_call_id"):
                    # Run tools in the background so audio, pings and interruptions keep flowing meanwhile.
                    task = asyncio.create_task(self.run_tool(call))
                    self.tasks.add(task)
                    task.add_done_callback(self.tasks.discard)
            elif kind == "error":
                await self.to_browser({"type": "error", "message": str(event.get("message") or "The voice session reported an error.")[:240]})

    async def run_tool(self, call: dict[str, Any]) -> None:
        name = str(call.get("tool_name", ""))
        params = call.get("parameters") if isinstance(call.get("parameters"), dict) else {}
        self.pending += 1
        await self.to_browser({"type": "working", "label": _working_label(name, json.dumps(params))})
        try:
            result = await self.execute(name, params)
            if result.get("cards") or result.get("resolved"):
                await self.to_browser({"type": "cards", "cards": result.get("cards", []), "resolved": result.get("resolved")})
            await self.to_eleven({
                "type": "client_tool_result",
                "tool_call_id": call["tool_call_id"],
                "result": str(result.get("output", "")),
                "is_error": False,
            })
        except Exception:
            pass  # the call is closing
        finally:
            self.pending = max(0, self.pending - 1)
            if self.pending == 0:
                await self.to_browser({"type": "working", "label": None})

    async def execute(self, name: str, args: dict[str, Any]) -> dict[str, Any]:
        try:
            chat_limiter.check(self.identity["user_id"])
            if name == "show_ui":
                return show_ui(args)  # structured JSON for the screen; the agent keeps speaking as normal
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
            pumps = [asyncio.create_task(self.pump_browser()), asyncio.create_task(self.pump_eleven())]
            done, pending = await asyncio.wait(pumps, return_when=asyncio.FIRST_COMPLETED)
            for task in pending:
                task.cancel()
            for task in done:
                task.exception()  # mark retrieved; a closed socket is a normal end
        except ElevenLabsVoiceError as exc:
            await self.to_browser({"type": "error", "message": str(exc), "fatal": True})
        except websockets.ConnectionClosed as exc:
            reason = (exc.rcvd.reason if exc.rcvd else "") or ""
            await self.to_browser({"type": "error", "message": (reason or "The ElevenLabs voice connection closed.")[:200], "fatal": True})
        except Exception:
            await self.to_browser({"type": "error", "message": "The ElevenLabs voice connection failed. Please try again.", "fatal": True})
        finally:
            for task in list(self.tasks):
                task.cancel()
            if self.upstream is not None:
                try:
                    await self.upstream.close()
                except Exception:
                    pass


@router.websocket("/ws")
async def elevenlabs_voice_socket(browser: WebSocket, token: str = "", persona: str = "", tz: str = "UTC") -> None:
    """Browser ⇄ backend ⇄ ElevenLabs agent. Frames are JSON:
    browser→server {type: audio|greet|text|stop}; server→browser {type: ready|audio|speech_started|user_text|assistant_text|working|cards|error}.
    Audio is base64 PCM16 mono; the rates are announced in `ready` ({input_rate, output_rate}, normally 16000).
    """
    origin = browser.headers.get("origin")
    if origin and origin not in settings.allowed_origins:
        await browser.close(code=4403)
        return
    if not eleven.configured() or persona not in PERSONAS:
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
