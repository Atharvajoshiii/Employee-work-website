"""Profiles ("personas") replace sign-in: the web app picks one and sends it as `X-Persona`."""
from __future__ import annotations

from contextvars import ContextVar
from typing import Any

# Per-request persona key, set from the X-Persona header by PersonaMiddleware.
_persona_var: ContextVar[str | None] = ContextVar("pinepal_persona", default=None)


def current_persona() -> str | None:
    return _persona_var.get()


def set_persona(key: str | None) -> None:
    """Bind the profile for the current task. HTTP requests get this from X-Persona; WebSocket handlers call it directly."""
    _persona_var.set(key)


class PersonaMiddleware:
    """Pure ASGI middleware (safe with streaming responses) that records the X-Persona header."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        token = None
        if scope["type"] == "http":
            for key, value in scope.get("headers", []):
                if key == b"x-persona":
                    token = _persona_var.set(value.decode("latin-1").strip().lower() or None)
                    break
        try:
            await self.app(scope, receive, send)
        finally:
            if token is not None:
                _persona_var.reset(token)


PERSONAS: dict[str, dict[str, Any]] = {
    "developer": {
        "key": "developer",
        "name": "Alex Rodriguez",
        "first_name": "Alex",
        "initials": "AR",
        "role": "Developer",
        "label": "Developer experience",
        "tagline": "Arrive prepared for release validation while handling daily employee activities efficiently.",
        "email": "persona.developer@pinepal.local",
        "handled": {"count": 6, "saved": "40 min", "ring": 60},
        "views": [
            {"slug": "morning-brief", "title": "Morning Brief"},
            {"slug": "meeting-preparation", "title": "Meeting Preparation"},
            {"slug": "meeting-summary", "title": "Meeting Summary"},
            {"slug": "employee-action-center", "title": "Employee Action Center"},
        ],
    },
    "product-owner": {
        "key": "product-owner",
        "name": "Sophia Lee",
        "first_name": "Sophia",
        "initials": "SL",
        "role": "Product Owner",
        "label": "Product Owner experience",
        "tagline": "Coordinate teams, stakeholders, approvals, and readiness decisions.",
        "email": "persona.product-owner@pinepal.local",
        "handled": {"count": 17, "saved": "1.6 hrs", "ring": 70},
        "views": [
            {"slug": "leadership-dashboard", "title": "Leadership Dashboard"},
            {"slug": "review-readiness-center", "title": "Review Readiness Center"},
            {"slug": "meeting-companion", "title": "Meeting Companion"},
            {"slug": "management-action-center", "title": "Management Action Center"},
        ],
    },
    "tech-lead": {
        "key": "tech-lead",
        "name": "Daniel Morgan",
        "first_name": "Daniel",
        "initials": "DM",
        "role": "Tech Lead / CTO",
        "label": "Tech Lead / CTO experience",
        "tagline": "Govern through exception and focus only on strategic decisions.",
        "email": "persona.tech-lead@pinepal.local",
        "handled": {"count": 38, "saved": "3.1 hrs", "ring": 85},
        "views": [
            {"slug": "enterprise-command-center", "title": "Enterprise Command Center"},
            {"slug": "executive-review-workspace", "title": "Executive Review Workspace"},
            {"slug": "decision-center", "title": "Decision Center"},
            {"slug": "leadership-action-center", "title": "Leadership Action Center"},
        ],
    },
}


def public_persona(key: str) -> dict[str, Any]:
    """Persona fields that are safe to return to the browser."""
    p = PERSONAS[key]
    return {k: p[k] for k in ("key", "name", "first_name", "initials", "role", "label", "tagline", "views", "handled")}
