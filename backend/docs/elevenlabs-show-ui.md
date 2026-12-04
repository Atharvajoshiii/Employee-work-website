# ElevenLabs agent: the `show_ui` tool

The agent keeps **speaking exactly as before**. It also calls one extra client tool, `show_ui`, with the same facts as
JSON. The backend validates that JSON and sends it to the browser as a `ui_component` card, which the frontend draws as
a schedule, a list or a summary. The JSON is never spoken: it travels on the tool channel, not in the reply text.

## 1. Add the client tool (ElevenLabs dashboard → Agent → Tools → Add tool → **Client**)

- **Name:** `show_ui` (must match exactly)
- **Wait for response:** off is fine (the agent does not need the result before it keeps talking)
- **Description:**

  > Show structured details on the user's screen while you speak. Call it together with your spoken answer when the
  > answer has several items (meetings, blockers, owners, due dates, key numbers) and no result card was already shown by
  > another tool. Use only facts you were given or just said. It does not replace speaking.

- **Parameters** (add each as a parameter, or paste this schema if your editor takes JSON):

```json
{
  "type": "object",
  "properties": {
    "type": { "type": "string", "enum": ["schedule", "list", "summary"],
      "description": "schedule = meetings/events with times; list = items with owner/due/status; summary = headline numbers." },
    "title": { "type": "string", "description": "Short card title, e.g. \"Today's meetings\"." },
    "subtitle": { "type": "string", "description": "Optional one-line context." },
    "items": {
      "type": "array",
      "description": "Up to 8 rows, in the order spoken.",
      "items": {
        "type": "object",
        "properties": {
          "title": { "type": "string" },
          "subtitle": { "type": "string" },
          "time": { "type": "string", "description": "For schedule rows, e.g. \"10:00 AM\"." },
          "status": { "type": "string", "description": "Short label, e.g. \"Concluded\", \"Blocked\", \"Due Friday\"." },
          "tone": { "type": "string", "enum": ["good", "warn", "bad", "info"],
            "description": "good = on track/done, warn = needs attention, bad = blocked/late, info = neutral." },
          "owner": { "type": "string" },
          "due": { "type": "string" },
          "tag": { "type": "string" }
        },
        "required": ["title"]
      }
    },
    "metrics": {
      "type": "array",
      "description": "Up to 4 headline numbers.",
      "items": {
        "type": "object",
        "properties": {
          "label": { "type": "string" },
          "value": { "type": "string" },
          "tone": { "type": "string", "enum": ["good", "warn", "bad", "info"] }
        },
        "required": ["label", "value"]
      }
    },
    "note": { "type": "string", "description": "Optional footnote." }
  },
  "required": ["type", "title"]
}
```

## 2. Add this to the agent's system prompt

```
SCREEN
- When your answer lists several things (meetings, blockers, owners, due dates, key numbers) and no other tool already
  put a card on screen, also call show_ui with the same facts as structured JSON, while you speak the answer normally.
- show_ui never replaces speaking. Do not read its contents aloud again, and do not mention JSON or "the screen data".
- Use type "schedule" for meetings with times, "list" for blockers/tasks with owner, due and status, and "summary" for
  headline numbers. Only include facts you were given or just said. Never invent names, times or numbers.
- Skip show_ui for greetings, small talk, and one-line answers.
- Keep calling the real tools (get_calendar_today, ask_pinepal, ...) for live Jira, Outlook, Teams and ServiceNow data.
  Those return native cards. Use show_ui only when no such card applies.
```

## 3. Example call

```json
{
  "type": "schedule",
  "title": "Today's meetings",
  "items": [
    { "time": "10:00 AM", "title": "Baptist Platform Alignment", "status": "Concluded", "tone": "info" },
    { "time": "12:00 PM", "title": "PineApp Release Readiness Review", "status": "Concluded", "tone": "info" }
  ]
}
```

## How it behaves

- While the call runs, the screen shows "Preparing the details…" placeholders until the card arrives.
- The text answer always stays visible; the card appears under it.
- Anything that is not a known type, tone or field is dropped by the backend (`sanitize_ui` in
  `app/services/voice_tools.py`), and long text is clipped, so the model cannot push arbitrary content to the screen.
- The Azure voice relay needs no dashboard work: `show_ui` is already in its tool list and instructions
  (`app/services/azure_voice.py`).
