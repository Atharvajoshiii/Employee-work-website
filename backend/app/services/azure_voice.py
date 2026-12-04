from __future__ import annotations

from typing import Any
from urllib.parse import quote, urlparse

from app.core.config import Settings

# Voice Live needs a *model name* here (not a deployment label). Used when the configured value isn't accepted.
FALLBACK_MODEL = "gpt-realtime"


def _quick_tool(name: str, description: str, properties: dict[str, Any] | None = None) -> dict[str, Any]:
    return {"type": "function", "name": name, "description": description, "parameters": {"type": "object", "properties": properties or {}}}


# Fast paths for the most common read requests: they call the app directly (no agent step), so they answer sooner.
QUICK_TOOLS: list[dict[str, Any]] = [
    _quick_tool(
        "get_servicenow_approvals",
        "List the user's ServiceNow approvals. Use for 'my approvals', 'what's waiting for me to approve'. Defaults to pending ones.",
        {"state": {"type": "string", "enum": ["requested", "approved", "rejected"], "description": "Defaults to requested (pending)."}},
    ),
    _quick_tool("get_servicenow_requests", "List recent ServiceNow service requests (REQ numbers). Use for 'my requests'."),
    _quick_tool("get_calendar_today", "Read today's Outlook calendar. Use for 'what's on my calendar', 'my schedule today'."),
    _quick_tool("get_reminders", "List the user's active reminders. Use for 'my reminders', 'what do I need to do'."),
]

_UI_TONE = {"type": "string", "enum": ["good", "warn", "bad", "info"], "description": "good = on track/done, warn = needs attention, bad = blocked/late, info = neutral."}

# Parameter schema for `show_ui`. The same JSON is what the ElevenLabs agent's client tool must declare
# (see backend/docs/elevenlabs-show-ui.md), so both voice engines send the screen the same structured data.
SHOW_UI_PARAMETERS: dict[str, Any] = {
    "type": "object",
    "properties": {
        "type": {"type": "string", "enum": ["schedule", "list", "summary"], "description": "schedule = meetings/events with times; list = items with owner/due/status; summary = headline numbers."},
        "title": {"type": "string", "description": "Short card title, e.g. \"Today's meetings\"."},
        "subtitle": {"type": "string", "description": "Optional one-line context."},
        "items": {
            "type": "array",
            "description": "Up to 8 rows, in the order spoken.",
            "items": {
                "type": "object",
                "properties": {
                    "title": {"type": "string"},
                    "subtitle": {"type": "string"},
                    "time": {"type": "string", "description": "For schedule rows, e.g. \"10:00 AM\"."},
                    "status": {"type": "string", "description": "Short label, e.g. \"Concluded\", \"Blocked\", \"Due Friday\"."},
                    "tone": _UI_TONE,
                    "owner": {"type": "string"},
                    "due": {"type": "string"},
                    "tag": {"type": "string"},
                },
                "required": ["title"],
            },
        },
        "metrics": {
            "type": "array",
            "description": "Up to 4 headline numbers.",
            "items": {
                "type": "object",
                "properties": {"label": {"type": "string"}, "value": {"type": "string"}, "tone": _UI_TONE},
                "required": ["label", "value"],
            },
        },
        "note": {"type": "string", "description": "Optional footnote."},
    },
    "required": ["type", "title"],
}

TOOLS: list[dict[str, Any]] = [
    *QUICK_TOOLS,
    {
        "type": "function",
        "name": "show_ui",
        "description": (
            "Show structured details on the user's screen while you speak. Call it together with your spoken answer when the "
            "answer has several items (meetings, blockers, owners, due dates, key numbers) and no result card was already "
            "shown by another tool. Use only facts you were given or just said. It does not replace speaking."
        ),
        "parameters": SHOW_UI_PARAMETERS,
    },
    {
        "type": "function",
        "name": "ask_pinepal",
        "description": (
            "Handle any other request that needs the user's apps or data, and every action that changes something: "
            "Jira, Outlook email, Teams, notes, approving or rejecting items, meeting preparation, priorities, sprint "
            "plans, handovers. Returns what to tell the user. Use it instead of guessing."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "request": {
                    "type": "string",
                    "description": "The user's request, self-contained and in their own words (include ids or names they mentioned).",
                },
                "app": {
                    "type": "string",
                    "enum": ["servicenow", "jira", "outlook", "teams", "notes", "reminders", "general"],
                    "description": "Which app the request is about, when it is clear. Omit it if unsure.",
                },
            },
            "required": ["request"],
        },
    },
    {
        "type": "function",
        "name": "respond_to_proposal",
        "description": (
            "Confirm or cancel the change PinePal just proposed and is waiting on. Only call this right after a "
            "proposal when the user clearly says confirm / yes / go ahead, or cancel / no / discard it."
        ),
        "parameters": {
            "type": "object",
            "properties": {"decision": {"type": "string", "enum": ["confirm", "cancel"]}},
            "required": ["decision"],
        },
    },
]


def build_instructions(name: str, role: str) -> str:
    return (
        f"You are PinePal, the voice assistant for {name}, {role} at Baptist Health. "
        "Speak like a calm, capable colleague: natural, warm, and brief. Use one to three short sentences. "
        "Never use markdown, lists, or read out ids. Start speaking right away.\n\n"
        "TOOLS\n"
        "- Prefer the quick tools when they match: get_servicenow_approvals, get_servicenow_requests, "
        "get_calendar_today, get_reminders. For everything else involving the user's apps or data (Jira, Outlook "
        "email, Teams, notes, meetings, priorities, plans) and for any action that changes something, call ask_pinepal. "
        "Never guess or invent facts, names, numbers, or dates.\n"
        "- ALWAYS speak before calling any tool: one warm, specific sentence that names what you are doing, for example "
        "'Sure, let me pull up your ServiceNow approvals for you.' or 'One moment while I check today's calendar.' "
        "Make it a full natural sentence (about two seconds of speech), never just 'ok' or 'let me check'. "
        "Vary the wording. Then speak the result in your own words. Add nothing that the result did not say.\n"
        "- The result is a compact factual summary; ids appear in square brackets. Never read ids aloud. "
        "Details appear as cards on the user's screen, so give the headline and one or two highlights, not the whole list.\n"
        "- SCREEN: when your answer lists several things (meetings, blockers, owners, due dates, key numbers) and no "
        "other tool already put a card on screen, also call show_ui with the same facts as structured JSON, while you "
        "speak the answer normally. show_ui never replaces speaking, and you must not read its contents aloud again. "
        "Skip it for greetings, small talk, and one-line answers.\n"
        "- Each ask_pinepal call does one step. If the user wants to act on something from a result "
        "(for example 'approve the first one'), call ask_pinepal again and include that item's id in the request.\n\n"
        "CHANGES\n"
        "- Anything that changes data is only a proposal until the user confirms. Never say it is done before the "
        "result says so.\n"
        "- When the result says a change is prepared, state it in one sentence and ask them to say 'confirm' or "
        "'cancel'. If they clearly confirm or cancel, call respond_to_proposal. Do not treat silence, unrelated "
        "speech, or vague replies as a decision.\n\n"
        "OTHER\n"
        "- Greetings, small talk, and general questions: answer directly without tools.\n"
        "- If the audio is unclear, politely ask the user to repeat. Speak English by default, and switch only if the user clearly speaks another language."
    )


class AzureVoiceError(RuntimeError):
    """A safe-to-report error while talking to Azure Voice Live."""


class AzureVoiceService:
    """Settings and message builders for the Azure Foundry Voice Live API (same event style as OpenAI Realtime)."""

    def __init__(self, settings: Settings):
        self.settings = settings

    def _key(self) -> str:
        secret = self.settings.azure_speech_voice_api_key
        return secret.get_secret_value().strip() if secret else ""

    def configured(self) -> bool:
        return bool(self._host() and self._key())

    def _host(self) -> str:
        raw = (self.settings.azure_speech_voice_base_url or "").strip()
        if not raw:
            return ""
        return urlparse(raw if "//" in raw else f"https://{raw}").hostname or ""

    @property
    def configured_model(self) -> str:
        return (self.settings.azure_speech_voice_deployment_model or "").strip()

    @property
    def headers(self) -> dict[str, str]:
        return {"api-key": self._key()}

    def model_candidates(self) -> list[str]:
        """The configured name first, then the known-good fallback."""
        names = [self.configured_model, FALLBACK_MODEL]
        return [n for i, n in enumerate(names) if n and n not in names[:i]]

    def upstream_url(self, model: str) -> str:
        return (
            f"wss://{self._host()}/voice-live/realtime"
            f"?api-version={quote(self.settings.azure_speech_voice_api_version)}&model={quote(model)}"
        )

    def session_update(self, *, name: str, role: str) -> dict[str, Any]:
        return {
            "type": "session.update",
            "session": {
                "modalities": ["text", "audio"],
                "instructions": build_instructions(name, role),
                "voice": {"type": "azure-standard", "name": self.settings.azure_speech_voice_name},
                "input_audio_format": "pcm16",
                "input_audio_sampling_rate": 24000,
                "output_audio_format": "pcm16",
                "turn_detection": {
                    "type": "azure_semantic_vad",
                    "threshold": 0.5,
                    "prefix_padding_ms": 300,
                    "silence_duration_ms": 450,
                    "remove_filler_words": True,
                    "interrupt_response": True,
                    "create_response": True,
                },
                "input_audio_noise_reduction": {"type": "azure_deep_noise_suppression"},
                "input_audio_echo_cancellation": {"type": "server_echo_cancellation"},
                "input_audio_transcription": {"model": "azure-speech"},
                "tools": TOOLS,
                "tool_choice": "auto",
            },
        }
