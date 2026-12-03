# ElevenLabs voice agent: setup

The browser never talks to ElevenLabs. Flow:

```
browser ──WS (PCM16)──► /api/v1/voice/elevenlabs/ws ──signed WS──► ElevenLabs agent
                              │  (runs the agent's client tools server-side: ServiceNow, Outlook, Jira, …)
```

`.env` (backend):

```
ELEVENLABS_API_KEY=...
ELEVENLABS_AGENT_ID=...
```

Frontend: ElevenLabs is the default engine. Set `NEXT_PUBLIC_VOICE_PROVIDER=azure` to go back to Azure Foundry.

The API key needs permission for ElevenLabs Agents (Conversational AI). `api.elevenlabs.io` must be reachable from the backend host
(Capgemini's web filter has blocked it before).

## Agent configuration (ElevenLabs dashboard)

1. **Audio**: input and output format **PCM 16 kHz** (the default). `ulaw_8000` is rejected by the relay.
2. **Authentication**: leave it enabled (the backend uses a signed URL, which works either way).
3. **System prompt**: use the text in `build_instructions()` in `app/services/azure_voice.py`, or any prompt you prefer. To use
   per-user values, reference the dynamic variables the backend always sends: `{{user_first_name}}`, `{{user_name}}`,
   `{{user_role}}`, `{{user_timezone}}`. Suggested opening: *"Hi {{user_first_name}}, it's PinePal. How can I help?"*
   Or: enable **System prompt**, **First message** and **Language** overrides in the agent's *Security* tab and set
   `ELEVENLABS_USE_OVERRIDES=true`; the backend then sends the prompt and first message for each call.
4. **Tools**: add these as **Client tools** (not server tools; the backend executes them). Names must match exactly, and each
   should have **Wait for response** on.

| Tool name | Parameters | Description |
|---|---|---|
| `get_servicenow_approvals` | `state` (string, optional: `requested` / `approved` / `rejected`) | List the user's ServiceNow approvals. Use for "my approvals". Defaults to pending. |
| `get_servicenow_requests` | none | List recent ServiceNow service requests. |
| `get_calendar_today` | none | Read today's Outlook calendar. |
| `get_reminders` | none | List the user's active reminders. |
| `ask_pinepal` | `request` (string, **required**): the user's request, self-contained; `app` (string, optional: `servicenow` / `jira` / `outlook` / `teams` / `notes` / `reminders` / `general`) | Handle any other request needing the user's apps or data, and every action that changes something. |
| `respond_to_proposal` | `decision` (string, **required**: `confirm` / `cancel`) | Confirm or cancel the change PinePal just proposed. Only after the user clearly says so. |

Tell the agent in the prompt to say a short sentence before calling a tool (the app shows a "working" indicator meanwhile).

## Wire protocol used (for debugging)

Written from ElevenLabs' public Agents WebSocket API; not checked against the docs when it was implemented
(docs host blocked on the dev machine). If something fails, compare these with the current docs:

- `GET {base}/v1/convai/conversation/get-signed-url?agent_id=…` with header `xi-api-key` → `{signed_url}`
- Client → ElevenLabs: `conversation_initiation_client_data` (`dynamic_variables`, optional `conversation_config_override`),
  `{"user_audio_chunk": base64}`, `pong {event_id}`, `client_tool_result {tool_call_id, result, is_error}`, `user_message {text}`
- ElevenLabs → client: `conversation_initiation_metadata` (`user_input_audio_format`, `agent_output_audio_format`), `audio`
  (`audio_event.audio_base_64`, `event_id`), `user_transcript`, `agent_response`, `interruption`, `ping`, `client_tool_call`
  (`tool_name`, `tool_call_id`, `parameters`)

Code: `app/services/elevenlabs_voice.py`, `app/api/voice_elevenlabs.py`, `frontend/lib/voice/relayVoice.ts`.
