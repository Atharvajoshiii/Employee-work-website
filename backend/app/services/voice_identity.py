from __future__ import annotations

import base64
import hashlib
import hmac
import json
import time
from uuid import uuid4

from app.core.config import Settings


class VoiceIdentityError(ValueError):
    pass


def issue_voice_identity(settings: Settings, user_id: str, lifetime_seconds: int = 1800) -> tuple[str, str]:
    key = _signing_key(settings)
    session_id = str(uuid4())
    claims = {
        "sub": user_id,
        "sid": session_id,
        "aud": "pinepal-elevenlabs-voice",
        "exp": int(time.time()) + lifetime_seconds,
    }
    payload = _encode(json.dumps(claims, separators=(",", ":")).encode("utf-8"))
    signature = _encode(hmac.new(key, payload.encode("ascii"), hashlib.sha256).digest())
    return f"{payload}.{signature}", session_id


def verify_voice_identity(settings: Settings, token: str) -> dict[str, str]:
    try:
        payload, supplied_signature = token.split(".", 1)
        expected = _encode(hmac.new(_signing_key(settings), payload.encode("ascii"), hashlib.sha256).digest())
        if not hmac.compare_digest(supplied_signature, expected):
            raise VoiceIdentityError("Voice session is not authorized.")
        claims = json.loads(_decode(payload))
        if claims.get("aud") != "pinepal-elevenlabs-voice" or int(claims.get("exp", 0)) <= int(time.time()):
            raise VoiceIdentityError("Voice session has expired. Start a new session.")
        if not isinstance(claims.get("sub"), str) or not isinstance(claims.get("sid"), str):
            raise VoiceIdentityError("Voice session is not authorized.")
        return {"user_id": claims["sub"], "session_id": claims["sid"]}
    except VoiceIdentityError:
        raise
    except (ValueError, TypeError, json.JSONDecodeError) as exc:
        raise VoiceIdentityError("Voice session is not authorized.") from exc


def _signing_key(settings: Settings) -> bytes:
    if not settings.supabase_secret_key:
        raise VoiceIdentityError("Secure voice sessions are not configured on the backend.")
    # Domain-separated key derivation avoids adding another long-lived secret.
    root = settings.supabase_secret_key.get_secret_value().encode("utf-8")
    return hmac.new(root, b"pinepal/elevenlabs-voice-identity/v1", hashlib.sha256).digest()


def _encode(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).rstrip(b"=").decode("ascii")


def _decode(value: str) -> bytes:
    return base64.urlsafe_b64decode(value + "=" * (-len(value) % 4))
