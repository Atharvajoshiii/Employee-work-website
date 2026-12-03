"""ElevenLabs Agents (Conversational AI) voice: settings, signed-URL minting and message builders.

Protocol summary (WebSocket, JSON text frames):
  connect   wss://api.elevenlabs.io/v1/convai/conversation?agent_id=...  (we use a short-lived signed URL, so the
            API key is only ever used server-side, over HTTPS, to mint it)
  client →  conversation_initiation_client_data, {"user_audio_chunk": <base64>}, pong, client_tool_result,
            user_message, contextual_update
  server →  conversation_initiation_metadata, audio, user_transcript, agent_response, agent_response_correction,
            interruption, ping, client_tool_call

Keep every protocol-specific string in this module and in app/api/voice_elevenlabs.py.
"""
from __future__ import annotations

from typing import Any

import httpx

from app.core.config import Settings
from app.services.azure_voice import build_instructions


class ElevenLabsVoiceError(RuntimeError):
    """A safe-to-report error while talking to ElevenLabs."""


class ElevenLabsVoiceService:
    def __init__(self, settings: Settings):
        self.settings = settings

    def _key(self) -> str:
        secret = self.settings.elevenlabs_api_key
        return secret.get_secret_value().strip() if secret else ""

    @property
    def agent_id(self) -> str:
        return (self.settings.elevenlabs_agent_id or "").strip()

    def configured(self) -> bool:
        return bool(self._key() and self.agent_id)

    async def signed_url(self) -> str:
        """Mint a short-lived signed WebSocket URL for the agent (works for private agents too)."""
        url = f"{self.settings.elevenlabs_api_base_url.rstrip('/')}/v1/convai/conversation/get-signed-url"
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                response = await client.get(url, params={"agent_id": self.agent_id}, headers={"xi-api-key": self._key()})
        except httpx.HTTPError as exc:
            raise ElevenLabsVoiceError(
                "Couldn’t reach ElevenLabs. Check the network (api.elevenlabs.io may be blocked by a proxy or filter)."
            ) from exc
        if response.status_code in (401, 403):
            raise ElevenLabsVoiceError("ElevenLabs rejected the API key (it needs the Agents/Conversational AI permission).")
        if response.status_code in (404, 422):
            raise ElevenLabsVoiceError("ElevenLabs doesn’t recognise the configured agent id.")
        if response.status_code >= 400:
            raise ElevenLabsVoiceError(f"ElevenLabs couldn’t start the voice session (HTTP {response.status_code}).")
        signed = response.json().get("signed_url") if response.content else None
        if not isinstance(signed, str) or not signed.startswith("ws"):
            raise ElevenLabsVoiceError("ElevenLabs returned an unexpected response when starting the voice session.")
        return signed

    def initiation_message(self, *, first_name: str, name: str, role: str, tz: str) -> dict[str, Any]:
        """First frame after connecting. Dynamic variables are always sent ({{user_first_name}} etc. in the dashboard
        prompt); prompt/first-message overrides only when ELEVENLABS_USE_OVERRIDES is on."""
        message: dict[str, Any] = {
            "type": "conversation_initiation_client_data",
            "dynamic_variables": {
                "user_first_name": first_name,
                "user_name": name,
                "user_role": role,
                "user_timezone": tz,
            },
        }
        if self.settings.elevenlabs_use_overrides:
            message["conversation_config_override"] = {
                "agent": {
                    "prompt": {"prompt": build_instructions(name, role)},
                    "first_message": f"Hi {first_name}, it’s PinePal. How can I help?",
                    "language": "en",
                }
            }
        return message


def pcm_rate(audio_format: Any) -> int:
    """'pcm_16000' → 16000. Anything else (ulaw_8000, …) can't be played by the browser relay."""
    text = str(audio_format or "")
    if text.startswith("pcm_") and text[4:].isdigit():
        return int(text[4:])
    raise ElevenLabsVoiceError(f"The agent uses the audio format “{text or 'unknown'}”. Set the agent’s input and output audio to PCM 16 kHz.")
