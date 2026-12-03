# PinePal Backend — Analysis & Implementation Reference

> Single-source reference so the backend files need not be re-read. Generated from code analysis (FastAPI, Python 3.14).
> Status legend: ✅ working as coded · ⚠️ partial / caveat · ❌ missing
>
> **Sections 1–8 describe the original mobile backend. The web changes are in section 9 (current state) and override anything above that conflicts.**

---

## 1. Architecture (one screen)

```
iOS app ──Bearer(Supabase JWT)──► FastAPI (app.main)
   │                                  ├─ /api/v1/auth, conversations, integrations, jira, microsoft, chat/stream  (jira_agent.py)
   │                                  ├─ /api/v1/voice/session, /voice/events                                     (routes.py)
   │                                  └─ /api/v1/voice/llm/v1/chat/completions   ◄── ElevenLabs Custom LLM        (voice_llm.py)
   ▼
ElevenLabs Agent (WebRTC) ──Custom LLM (OpenAI-compatible SSE)──► voice_llm ──► chat_stream (same brain as text chat)
                                                                           │
                                  IntentAgent (gpt-4.1-mini) → route → Orchestrator (gpt-4.1, Responses API, ≤6 tool loops)
                                                                           │
          Notes/Reminders (Supabase) · Jira (Atlassian OAuth) · Teams/Outlook (MS Graph OAuth) · Demo "presentation" tools
```

- Stack: FastAPI, httpx, pydantic-settings, cryptography (AES-GCM), uvicorn. **No SDKs** — all providers via raw REST (PostgREST for Supabase, OpenAI Responses API).
- Persistence: Supabase via `SupabaseStore.request(method, table, params, json_body, prefer)` using the **secret key** (RLS bypass; every query manually filtered by `user_id`).
- CORS: `PINEPAL_ALLOWED_ORIGINS` (default `http://localhost:3000`), methods GET/POST/PUT/DELETE.
- Config (`core/config.py`): `ELEVENLABS_API_KEY, ELEVENLABS_AGENT_ID, ELEVENLABS_API_BASE_URL, ELEVENLABS_CUSTOM_LLM_SECRET, OPENAI_API_KEY, OPENAI_MODEL(gpt-4.1), OPENAI_INTENT_MODEL(gpt-4.1-mini), JIRA_CLIENT_ID/SECRET/REDIRECT_URI/SITE_URL, MICROSOFT_CLIENT_ID/SECRET/TENANT_ID(organizations)/REDIRECT_URI/TOKEN_ENCRYPTION_KEY(64 hex), SUPABASE_URL/PUBLISHABLE_KEY/SECRET_KEY`.

> 🔴 **Security action:** `.env.example` contains a populated-looking `ELEVENLABS_CUSTOM_LLM_SECRET` and a hard-coded default `elevenlabs_agent_id` in `config.py`. Treat the secret as compromised → rotate it, replace with a placeholder, never commit credentials. Also `.venv/` is inside the project folder (should be git-ignored/not synced).

---

## 2. Auth model

| Token | Issued by | Used for | Lifetime |
|---|---|---|---|
| Supabase access token (anonymous user) | `POST /auth/session` | all app APIs (`Authorization: Bearer`) | ~1h (`expires_in`) |
| Voice token (`voice_token`) | `POST /voice/session` | `GET /voice/events`, `chat_stream` fallback via header `X-Pinepal-Voice-Token`, passed to ElevenLabs LLM in `elevenlabs_extra_body.pinepal_voice_token` | 30 min |
| Custom-LLM secret | env | ElevenLabs → `/voice/llm/...` `Authorization: Bearer <secret>` (constant-time compare) | static |

Voice token = `base64url(claims).base64url(HMAC-SHA256)`; claims `{sub:user_id, sid:session_id(uuid), aud:"pinepal-elevenlabs-voice", exp}`; key derived from Supabase secret via HMAC domain separation.

---

## 3. API reference

Base prefix `/api/v1` unless stated. Errors are `{"detail": "<message>"}`.

### 3.1 Operations
| `GET /health` (no prefix) → `{"status":"ok"}` |

### 3.2 Session / auth
**POST `/auth/session`** (no auth)
- Req: `{"refresh_token": string|null}` — null → creates anonymous Supabase user; expired token → silently creates new anon user.
- Res 200: `{"access_token":str,"refresh_token":str,"expires_in":int}` · 503 on Supabase error.

### 3.3 Conversations (chat history, all Bearer)
| Method | Path | Req | Res |
|---|---|---|---|
| GET | `/conversations` | – | `[{id,title,created_at,updated_at}]` (max 100, newest first) |
| POST | `/conversations` | `{"id":uuid,"title":str(1–120)}` | row `{id,user_id,title,created_at,updated_at}`; idempotent; 409 if id owned by another user |
| GET | `/conversations/{id}/messages` | – | `[{id,role,content,cards,created_at}]` (max 1000, asc); 404 if not owner |
| PUT | `/conversations/{id}/messages` | `{"id":uuid,"role":"user"\|"assistant","content":str≤12000,"cards":[object]}` | `{"saved":"true"}` (upsert on id; bumps conversation `updated_at`); 422 bad role; 409 id clash |
| DELETE | `/conversations/{id}` | – | 204 |

### 3.4 Integrations
- **GET `/integrations/status`** → `{"jira":bool,"teams":bool,"outlook":bool}`
- **GET `/jira/status`** → `{"connected":bool,"project_key":"KAN","site_url"?:str}`
- **DELETE `/integrations/{service}`** (`jira|teams|outlook`) → 204; deletes connection, oauth states and pending actions for that service; 404 unknown.
- **POST `/jira/connect-url`** → `{"url":"https://auth.atlassian.com/authorize?..."}` (state stored 10 min)
- **POST `/microsoft/connect-url?service=teams|outlook`** → `{"url":"https://login.microsoftonline.com/{tenant}/oauth2/v2.0/authorize?..."}`
- **GET `/auth/jira/callback?code&state&error`** and **GET `/auth/microsoft/callback?...`** → 303 redirect to `pinepal://jira|microsoft/connected` or `pinepal://.../error?message=...`

### 3.5 Chat (SSE) — **POST `/chat/stream`**
Auth: `Authorization: Bearer` **or** header `X-Pinepal-Voice-Token`.
Req:
```json
{"message":"str(1–12000)","history":[{"role":"user|assistant","content":"str"}],  // ≤30, last 12 used
 "timezone":"Europe/Paris","voice":false,"voice_session_id":null,"voice_style_prompt":null}
```
Res: `text/event-stream`, frames `event: <name>\ndata: <json>\n\n`. Events:

| Event | Data |
|---|---|
| `status` | `{"label":str}` |
| `text_delta` | `{"text":str}` |
| `done` | `{}` |
| `error` | `{"message":str}` |
| `connection_required` | `{"project_key":"KAN","site_url":str}` (Jira) |
| `microsoft_connection_required` | `{"service":"teams"\|"outlook"}` |
| `jira_result` | `{"type":"issues","items":[Issue]}` / `{"type":"issue","item":Issue}` / `{"type":"project","item":{key,name,description,project_type}}` |
| `personal_result` | `{"type":"note","item":Note}` / `{"type":"notes","items":[],"query"}` / `{"type":"reminder","item":Reminder}` / `{"type":"reminders","items":[]}` |
| `microsoft_result` | `teams_chats`, `teams_messages`, `outlook_messages`, `outlook_message`, `outlook_events`, `outlook_folders` (see §5) |
| `approval_required` | `{"id":uuid,"action":str,"arguments":{},"project_key":"KAN"\|"Microsoft","expires_at":iso}` |
| `meeting_briefing` | `{"briefing":{title,objective,suggested_questions[],documents[],dependency_warning\|null}}` |
| `architecture_summary` | `{"summary":str,"document_preview":{title,sections[{heading,body}]}}` |
| `sprint_plan` | `{"insights":{scope,dependencies,team_availability,delivery_risk,recommendation},"follow_up_actions":[{action,owner,due_date}]}` |
| `sprint_allocations` | `{"allocations":[{work,current_owner,suggested_owner,reason}],"explanation":str}` |
| `daily_reflection` | `{meetings_completed,tasks_completed,jira_items_updated,follow_ups_identified,hours_worked,sprint_planning,meetings_attended,dependencies,tomorrow_priorities[],progress,open_items[]}` |
| `tomorrow_priorities` | `{"priorities":[str]}` |
| `priorities` | `{"items":[str]}` |
| `appointment_pto` | `{provider_name,provider_url:null,pto_balance_hours,full_day_hours,balance_after_approval_hours,requested_date,demo_only:true}` |
| `handover` | `{tasks:[{task,suggestion}],status}` |

Issue = `{key,summary,status,issue_type,priority,assignee,updated,url}` (+ detail: `description,reporter,created,due_date,labels,comments[{author,body,created}≤3]`).
Note = `{id,title,body,created_at,updated_at}`; Reminder = `{id,title,due_at,details,completed_at,created_at}`.

### 3.6 Approvals (human-in-the-loop for all writes)
- **POST `/jira/actions/{action_id}/approve`** (Bearer) → `{"result": <write result>}`; 404 expired/used (TTL 10 min, single use); 400 provider rejection (action re-armed); 503 store.
- **DELETE `/jira/actions/{action_id}`** → 204 (cancel).
  *(Despite the "jira" path, the same endpoints approve Teams/Outlook actions.)*
- Write results: Jira → Issue; `{"type":"teams_sent","id","message"}`; `{"type":"outlook_sent","to","subject"}`; `{"type":"outlook_event_created","item":Event}`; ambiguous → `{"type":"assignee_choices"|"transitions",...}`.

### 3.7 Reminders
- **POST `/reminders/{reminder_id}/complete`** (Bearer) → `{"item":Reminder}`; 404 if not found.

### 3.8 Voice
**POST `/voice/session`** (Bearer) → 200
```json
{"conversation_token":"<ElevenLabs WebRTC token>","voice_token":"<signed pinepal token>"}
```
Calls `GET {ELEVENLABS_API_BASE_URL}/v1/convai/conversation/token?agent_id=...` with `xi-api-key` (8s timeout). 401 no/invalid Bearer; 503 EL/signing not configured.

**GET `/voice/events?after_id=0`** header `X-Pinepal-Voice-Token` → `[{"id":int,"turn_id":str,"user_message":str,"event_name":str,"payload":{}}]`
Poll for native-card events of this user+session (max 100, ascending, unexpired). Opportunistic prune of expired rows every 5 min/worker. Table: `voice_response_events`.

**POST `/voice/llm/v1/chat/completions`** (ElevenLabs → backend, OpenAI-compatible)
- Auth: `Bearer <ELEVENLABS_CUSTOM_LLM_SECRET>`.
- Req: `{"model":"pinepal-work","messages":[{role,content}](1–40),"stream":true,"elevenlabs_extra_body":{"pinepal_voice_token":"...","timezone":"UTC"}}`
- Res: `text/event-stream` of `chat.completion.chunk` (`delta.content`) ending with `finish_reason:"stop"` and `data: [DONE]`.

---

## 4. Agents & tools

### 4.1 Pipeline per turn (`chat_stream`)
1. **IntentAgent** (`gpt-4.1-mini`, strict JSON schema) → `{route, action, normalized_request, confidence, needs_clarification, clarification_question}`; routes: `jira|notes|reminders|outlook|teams|general|clarify`; actions `read|write|general|unclear`.
2. **Deterministic overrides** (keyword detectors force `route=general` and bypass LLM tool choice): morning mood, meeting prep, sprint plan/allocations, daily reflection, tomorrow priorities, appointment+PTO, handover, handover-notify (→ teams/write), back-pain check-in. Daily reflection, tomorrow priorities and appointment/PTO emit cards **directly**.
3. Clarify if `confidence < 0.55`/unclear.
4. Connection gate (Teams/Outlook/Jira not connected → `*_connection_required`).
5. **Orchestrator** (`gpt-4.1`, OpenAI Responses API streaming, `store:false`, tools filtered by route, **max 6 tool rounds**).
6. Write tools never execute: create `jira_pending_actions` row → `approval_required` → stop turn.

### 4.2 Agents per app
| App | Route | Tools | Read/Write | Backing |
|---|---|---|---|---|
| Notes | `notes` | `notes_create(title,body)`, `notes_search(query)`, `notes_update(note_id,title\|null,body\|null)` | direct (no approval) | Supabase `notes` |
| Reminders | `reminders` | `reminders_create(title,details\|null,due_at ISO+tz, must be future)`, `reminders_list()`, `reminders_complete(reminder_id)` | direct | Supabase `reminders` |
| Jira (KAN) | `jira` | read: `jira_search_issues(query,status,assignee,limit)`, `jira_get_issue(issue_key)`, `jira_get_project()` · write(approval): `jira_create_issue(summary,description,issue_type)`, `jira_update_issue(issue_key,summary,description,priority)`, `jira_assign_issue(issue_key,assignee_query)`, `jira_add_comment(issue_key,comment)`, `jira_transition_issue(issue_key,status)` | read direct, write approval | Atlassian REST v3 |
| Teams | `teams` | read: `teams_list_chats(limit)`, `teams_get_messages(chat_id,limit)`, `teams_search_messages(query,limit)` · write: `teams_send_message(chat_id,message)` | write approval | MS Graph |
| Outlook | `outlook` | read: `outlook_search_mail`, `outlook_get_mail(message_id)`, `outlook_list_folders`, `outlook_list_calendar(start,end,limit)` · write: `outlook_send_mail(to,subject,body)`, `outlook_create_event(subject,start,end,timezone,location,attendee)` | write approval | MS Graph |
| General / presentation | `general` | `pinepal_show_meeting_briefing`, `_architecture_summary`, `_sprint_plan`, `_sprint_allocations`, `_daily_reflection`, `_tomorrow_priorities`, `_priorities(items[])`, `_appointment_pto`, `_handover` | emit cards only | **Static demo data** (`services/demo.py`) |

### 4.3 Important behaviours / quirks
- ⚠️ **Jira in text chat is knowledge-base-only**: for `route=jira` and `voice=false`, Jira tools are disabled (`tools=[]`) and the model answers solely from `knowledge/BHC-PPM_Sprint_Board_Knowledge_Base.md` (read-only, "BHC-PPM" board). **Voice** still uses live Jira (KAN). So chat and voice give different Jira sources; live write tools are effectively unreachable from chat.
- Jira live service is hard-locked to project `KAN`; `BHC-PPM` knowledge base is a separate fictional dataset.
- Max history: 12 turns to orchestrator, 6 to intent agent.
- Email/Teams contents are declared untrusted (prompt-injection guard in system prompt).
- Search limits: 1–20 items (default 8); Teams search scans 10 chats × 50 msgs.
- Microsoft tool inputs: chat ID ≤200 chars, message ≤5000, email body ≤10000.

---

## 5. Integration status (are they properly built?)

| Integration | OAuth | Token storage | Refresh | Read | Write | Verdict |
|---|---|---|---|---|---|---|
| **Supabase** (auth + data) | anonymous sign-in | n/a | refresh_session | ✅ | ✅ | ✅ solid; ⚠️ new HTTP client per call, secret key bypasses RLS |
| **Notes / Reminders** | n/a | n/a | n/a | ✅ | ✅ | ✅ complete, user-scoped, validated |
| **Jira** | ✅ Atlassian 3LO, `read:jira-work write:jira-work read:jira-user offline_access`, state 10 min single-use, site check vs `JIRA_SITE_URL` | ⚠️ **access/refresh tokens in plain text** in `jira_connections` (Microsoft ones are encrypted) | ✅ (60s skew) | ✅ JQL, injection-escaped | ✅ approval-gated, ADF bodies | ⚠️ works, but KAN-only, chat bypasses it, plaintext tokens |
| **Microsoft Teams** | ✅ scopes `Chat.ReadBasic Chat.Read ChatMessage.Send` | ✅ AES-256-GCM | ✅ + 401 retry | ✅ | ✅ approval-gated | ✅ good; ⚠️ search is N+1 and Graph chat-message read may need admin consent in some tenants |
| **Microsoft Outlook** | ✅ `Mail.Read Mail.Send Calendars.ReadWrite` | ✅ AES-256-GCM | ✅ + 401 retry | ✅ mail, folders, calendarView | ✅ send mail, create event | ✅ good |
| **ElevenLabs voice** | token minting ✅ | n/a | n/a | n/a | n/a | ✅ see §6 |
| **OpenAI** | key auth | env | n/a | ✅ Responses API | n/a | ✅ no retry/backoff on errors |
| SharePoint / Calendar-other / MyChart / HR-PTO | – | – | – | ❌ | ❌ | ❌ **not integrated** (MyChart/PTO/handover/meeting docs are demo-only static data) |

Supabase tables (all RLS enabled, server-only access): `chat_conversations, chat_messages, jira_connections, jira_oauth_states, jira_pending_actions (also used for Teams/Outlook), microsoft_oauth_states, microsoft_teams_connections, microsoft_outlook_connections, notes, reminders, voice_response_events`. SQL in `backend/sql/*.sql`.

---

## 6. ElevenLabs voice agent — implementation

**Flow**
1. App → `POST /voice/session` (Bearer) → backend verifies user, signs `voice_token`, fetches EL `conversation_token`.
2. App starts EL WebRTC session with `conversation_token`, and must pass `pinepal_voice_token` (+ `timezone`) as **dynamic extra body** to the agent's Custom LLM.
3. EL agent configured with **Custom LLM** = `https://<backend>/api/v1/voice/llm` (model `pinepal-work`, secret header = `ELEVENLABS_CUSTOM_LLM_SECRET`). EL does STT/TTS; **all reasoning happens in the backend** (same `chat_stream` as text, `voice=true`).
4. Backend streams `text_delta` as OpenAI chunks → EL speaks. Progress `status` labels are spoken only for real operations ("I'm searching Jira now.").
5. Card events (`_CARD_EVENTS`: connection_required, microsoft_connection_required, jira_result, personal_result, microsoft_result, meeting_briefing, architecture_summary, sprint_plan, sprint_allocations, daily_reflection, tomorrow_priorities, priorities, appointment_pto, handover, approval_required/completed/cancelled) are **not spoken**; they are inserted into `voice_response_events` (best-effort) and the app polls `GET /voice/events?after_id=`.
6. **Voice approval**: backend speaks "Say confirm to apply this exact change, or cancel to discard it." Next turn, if prior assistant text contains that phrase **and** a pending action exists for this user+voice session, utterances `confirm/yes/go ahead/proceed/do it/apply it…` approve; `cancel/no/discard it…` cancel — handled without calling the LLM.

**Strengths:** secret-scoped LLM endpoint, per-session signed identity, user-scoped relay, no secrets in speech, approval bound to session.

**Gaps / risks**
- ⚠️ Approval phrase matching depends on **exact prior assistant text** in `messages`; ElevenLabs reformatting or interruptions will break it.
- ⚠️ `voice_style_prompt` is supported by `ChatRequest` but `voice_llm.py` never sets it → dashboard prompt (`DEMO_AGENT_SYSTEM_PROMPT.md`) has no effect on tone (README says it's optional).
- ⚠️ Only the latest ≤12 history messages forwarded; the EL system message is dropped (only user/assistant roles kept).
- ⚠️ Event relay is polling (no push); table must exist or cards silently vanish.
- ⚠️ No per-user rate limiting; no retries on OpenAI/EL calls; EL token timeout 8 s.
- ⚠️ Voice Jira uses live KAN while chat uses KB (inconsistent; DEMO prompt says KB-only for voice too → **conflict**).
- ⚠️ Hard-coded default `elevenlabs_agent_id` in code; `.env.example` agent ID differs.

---

## 7. Implementation plan (prioritised)

**P0 – Security / correctness**
1. Rotate the exposed Custom-LLM secret; scrub `.env.example`; remove default agent id from `config.py`; ensure `.env`, `.venv` excluded.
2. Encrypt Jira tokens (reuse Microsoft AES-GCM helper) in `jira_connections`.
3. Decide Jira source of truth: either (a) restore live Jira tools in chat for `KAN`, or (b) make voice KB-only too. Align `DEMO_AGENT_SYSTEM_PROMPT.md`, README, and code.
4. Add per-user rate limiting on `/chat/stream`, `/voice/session`, `/voice/llm/...`.

**P1 – Robustness**
5. Make voice approval state-based (pending action for session) rather than matching prior assistant wording; also accept explicit `confirm`/`cancel` only when a pending action exists.
6. Wire `voice_style_prompt` (from EL system message / `elevenlabs_extra_body`) or delete the dead field.
7. Shared `httpx.AsyncClient` (lifespan) for Supabase/OpenAI/Graph/Jira; add retries with backoff on 429/5xx.
8. Rename `/jira/actions/*` to `/actions/*` (keep alias); rename `jira_pending_actions` → generic `pending_actions`.
9. Replace Teams search N+1 with Graph search or limit/ cache; handle admin-consent errors with clear message.
10. Add tests (intent routing detectors, approval flow, token sign/verify, OAuth state expiry); add `/health` dependency checks.

**P2 – Product**
11. Replace demo tools (MyChart, PTO, handover, meeting docs, daily reflection) with real data: Outlook calendar + SharePoint/OneDrive docs, Jira, HR/PTO system connectors.
12. Support multiple Jira projects/sites (remove hard-coded `KAN`).
13. Push delivery for voice cards (SSE/WebSocket/Supabase Realtime) instead of polling.
14. Add observability: structured logs per turn (route, tools, latency, tokens), redacted.

---

## 8. Quick run reference
```powershell
cd backend; python -m venv .venv; .venv\Scripts\Activate.ps1; pip install -r requirements.txt
copy .env.example .env   # fill real values locally, never commit
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
Apply SQL files in `backend/sql/` to Supabase (enable **Anonymous sign-ins**). Register OAuth redirect URIs: `.../api/v1/auth/jira/callback`, `.../api/v1/auth/microsoft/callback`.

---

## 9. Web update — current state

### 9.1 Identity: profiles instead of sign-in
- Send the chosen profile on every request: header `X-Persona: developer | product-owner | tech-lead`. No token needed.
- `app/core/persona.py` (middleware + persona definitions) → `app/services/personas.py` maps each profile to one fixed Supabase user, **created on first use via the Supabase Auth admin API** (emails `persona.<key>@pinepal.local`). No SQL needed for this.
- `current_user_id()` resolves `X-Persona` first, then falls back to a Supabase bearer token. Everything per-user (connections, approvals, notes, history) is therefore per-profile.
- ⚠️ Anyone who can reach the API can act as any profile. Fine for a demo on a private network; keep the approval step on every write.

### 9.2 New / changed endpoints (all under `/api/v1`)
| Method | Path | Notes |
|---|---|---|
| GET | `/personas` | profile list for the picker (key, name, role, views[], handled) |
| GET | `/me` | selected profile + `notifications` count |
| GET | `/notifications` | pending approvals as notifications |
| GET | `/views/{persona}/{view}?tz=` | hero, ask, widgets, sources, handled; 12 views (slugs below) |
| GET/POST | `/decisions/{id}` · `/decisions/{id}/confirm` | Decision Center; body `{"option_id"}` |
| GET | `/actions/pending` | proposals awaiting confirmation (same shape as `approval_required`) |
| POST | `/actions/{id}/approve` · DELETE `/actions/{id}` | generic; `/jira/actions/*` still work |
| POST | `/actions/approve-batch` | `{"ids":[uuid…]}` → `{results:[{id,ok,result|error}],approved,failed}` |
| GET | `/servicenow/status · approvals · requests · requests/{REQ…}` | live ServiceNow reads |
| POST | `/servicenow/approvals/decision` | `{decision:"approved"|"rejected", approval_ids:[32-hex…], comment}` → proposal (confirm via `/actions/{id}/approve`) |

View slugs — developer: `morning-brief, meeting-preparation, meeting-summary, employee-action-center` · product-owner: `leadership-dashboard, review-readiness-center, meeting-companion, management-action-center` · tech-lead: `enterprise-command-center, executive-review-workspace, decision-center, leadership-action-center`.

View payload: `{persona, view, title, period, hero{eyebrow,title,body,pills?|rings?}, ask{placeholder,suggestions[],connected_to}, widgets{title,items[]}, sources[], handled{count,saved,ring}, voice_quote}`.
Widget `type` ∈ `task | metric | list | recommendation | live_quote | email_draft | decision`; fields mirror the frontend component props (`icon, title, eyebrow, value, value_tone, unit, progress, items[{label,tone,tag,tag_tone}], cta, span`). Each widget has `data_source: "demo" | "live"`.
Greeting follows `?tz=` (morning / afternoon / evening).

### 9.3 ServiceNow (live)
- Env: `SERVICENOW_INSTANCE_URL, SERVICENOW_USERNAME, SERVICENOW_PASSWORD`; optional per-profile approver scoping `SERVICENOW_USER_DEVELOPER / _PRODUCT_OWNER / _TECH_LEAD`.
- Agent route `servicenow`; tools `servicenow_list_approvals, servicenow_list_requests, servicenow_get_request` (read) and `servicenow_decide_approvals` (**approval-gated**).
- `management-action-center` → widget `servicenow-approvals` is overlaid with live data (falls back to demo with a `note` if ServiceNow errors).

### 9.4 Other changes
- OAuth callbacks redirect to `{FRONTEND_URL}/oauth/callback?service=jira|microsoft&status=connected|error[&message=…]` (frontend needs that page).
- CORS allows headers `X-Persona`, `X-Pinepal-Voice-Token`.
- Rate limits (per user, in memory): chat 30/min, voice session 10/min → HTTP 429.
- Supabase network failures now return 503 instead of 500.
- `.env.example` scrubbed (no real secret / agent id). **Rotate the old ElevenLabs custom-LLM secret.**
- `truststore` is used so HTTPS works behind corporate TLS inspection (verification stays on).

### 9.5 Needs one-time setup
- Run `backend/sql/web_persona_updates.sql` (creates `decision_records`) before `POST /decisions/{id}/confirm` works.
- ElevenLabs (`api.elevenlabs.io`) is **blocked by the corporate web filter** on the dev machine → `/voice/session` returns a clear 503 until IT allows it.

### 9.6 Still open
Workday, UKG, SharePoint, Power BI connectors; Jira token encryption; real data behind most dashboard widgets (currently the illustrative PineApp scenario); live meeting transcript/companion; voice approval still depends on the assistant's exact wording.

---

## 10. Real-time voice (OpenAI Realtime) — alongside ElevenLabs

Two voice engines now coexist; the web app picks via a switch in the assistant panel (default: OpenAI Realtime when configured). The ElevenLabs flow (`/voice/session`, `/voice/llm/...`, `/voice/events`) is unchanged.

**How Realtime works:** browser ⇄ OpenAI over WebRTC (speech-to-speech). The backend only mints a short-lived key and runs tools.
1. `POST /api/v1/voice/realtime/session` → `{client_secret, calls_url, model, voice, voice_token, first_name}` (the real key never leaves the server).
2. The browser POSTs its SDP offer to `calls_url` with the client secret; audio and a data channel open.
3. The model has two tools, executed via `POST /api/v1/voice/realtime/tool` (header `X-Pinepal-Voice-Token`):
   - `ask_pinepal {request, app?}` runs the normal agent pipeline (ServiceNow, Jira, Outlook, Teams, notes, reminders, demo scenarios, approvals). Returns `{output, cards[], awaiting_confirmation?}`. Read results return a compact summary immediately (ids in brackets).
   - `respond_to_proposal {decision: confirm|cancel}` applies or discards the pending proposal bound to this voice session. Returns `{output, resolved?:{id,status}}`.
4. `GET /api/v1/voice/providers` → `{default, openai:{available,model,voice}, elevenlabs:{available}}`.

**Env:** `OPENAI_API_KEY` (or `OPENAI_REALTIME_API_KEY`), `OPENAI_BASE_URL` (default `https://api.openai.com/v1`, now also used by chat and intent), `OPENAI_REALTIME_MODEL` (`gpt-realtime-2`), `OPENAI_REALTIME_TRANSCRIBE_MODEL` (`gpt-live-transcribe`), `OPENAI_REALTIME_VOICE` (`marin`).

**Latency (measured here):** first spoken word about 0.7 s after a request. Tool time fell from 7–8.5 s to about 2–3 s (skipped unneeded Jira/Teams/Outlook status lookups, parallelized Microsoft status, early return on read results, `app` hint skips the classifier). The session is pre-warmed when the panel opens, so mic to first word is about 2 s.

**Safety:** changes are only proposals. Voice confirm/cancel is bound to the signed voice session. A profile header that doesn't match the voice token is rejected (403).

**Known limits:** needs browser to `api.openai.com` WebRTC (UDP) reachability. The base URL must be OpenAI-compatible and reachable from the browser. Voice **cancel** was tested against live ServiceNow; voice **confirm** was not (it would change real records).

**Filling the wait (voice):** (1) the model must speak a specific one-sentence acknowledgement before any tool call; (2) while a tool runs, the call bar shows what it's doing ("Checking ServiceNow…") and a very soft two-note cue plays once the spoken acknowledgement ends (never over the model's voice); (3) quick tools skip the agent step for common reads: `get_servicenow_approvals`, `get_servicenow_requests`, `get_calendar_today`, `get_reminders` (all via `POST /voice/realtime/tool`). Everything else, and every change, still goes through `ask_pinepal`.

---

## 11. Azure Voice Live engine (third voice option)

Added alongside OpenAI Realtime and ElevenLabs; none of the others were changed (the switch in the assistant panel picks one; the default is unchanged).

**Design:** browser ⇄ **backend WebSocket relay** ⇄ Azure Voice Live. The Azure key never reaches the browser (browsers can't set the auth header on a WebSocket, and Entra tokens would need extra identity setup).
- `POST /api/v1/voice/azure/session` → `{voice_token, first_name}` (no Azure credential returned).
- `WS /api/v1/voice/azure/ws?token=&persona=&tz=` — refuses a bad token, a token for another profile, or a foreign `Origin`. Frames are JSON: browser→server `audio|greet|text|stop`; server→browser `ready|audio|speech_started|user_text|assistant_text|working|cards|error`. Audio is base64 PCM16 mono 24 kHz both ways.
- Tools run **on the server** (no extra browser→backend round trip): the same quick tools, `ask_pinepal` and `respond_to_proposal` as the OpenAI path, so approvals/ServiceNow/voice-cancel behave identically.
- `GET /api/v1/voice/providers` now also returns `azure: {available, voice}`.

**Env:** `AZURE_SPEECH_VOICE_BASE_URL`, `AZURE_SPEECH_VOICE_API_KEY`, `AZURE_SPEECH_VOICE_DEPLOYMENT_MODEL`; optional `AZURE_SPEECH_VOICE_NAME` (default `en-US-AvaMultilingualNeural`), `AZURE_SPEECH_VOICE_API_VERSION` (default `2026-04-10`).
**Important:** Voice Live's `model` parameter must be a *model name* (e.g. `gpt-realtime`), not a deployment label. If the configured value is rejected (`invalid_model`) the relay falls back to `gpt-realtime` and remembers it. Set `AZURE_SPEECH_VOICE_DEPLOYMENT_MODEL=gpt-realtime` to skip the extra attempt.

**Also changed:** voice instructions now default to English (the model had greeted in Portuguese before any speech).
**Measured (this machine):** ready ≈ 4 s on the first call (includes the fallback attempt), first audio ≈ 1.4 s after the greeting request, tool ≈ 2–3 s.

---

## 12. Voice engines removed — Azure Voice Live is now the only voice

**Removed:** the OpenAI Realtime voice engine and the ElevenLabs voice engine, with their endpoints (`/voice/session`, `/voice/events`, `/voice/llm/...`, `/voice/realtime/session`, `/voice/realtime/tool`, `/voice/providers`), services, settings (`ELEVENLABS_*`, `OPENAI_REALTIME_*`), the ElevenLabs SDK, the engine switch in the UI, and `DEMO_AGENT_SYSTEM_PROMPT.md`. Sections 6 and 10 above describe the removed engines and are historical.
**Kept:** OpenAI for the **typed assistant** (`OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`, `OPENAI_INTENT_MODEL`); the Azure voice tools call this same agent.
**Moved:** the shared voice tool code now lives in `app/services/voice_tools.py`; tool definitions and instructions in `app/services/azure_voice.py`.
**Database:** the `voice_response_events` table is no longer used (optional cleanup: `drop table if exists public.voice_response_events;`).
**Env cleanup:** `ELEVENLABS_*` and `OPENAI_REALTIME_*` lines in `.env` are ignored and can be deleted.
