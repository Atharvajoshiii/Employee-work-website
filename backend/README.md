# PinePal FastAPI backend

Backend for the Baptist Health employee web app: profile-based personas (no sign-in), dashboard views, a streaming assistant, approvals, and a real-time voice assistant.

## What's in it

- **Assistant (typed chat):** `POST /api/v1/chat/stream` (OpenAI). Routes a request to ServiceNow, Jira, Outlook, Teams, notes, reminders or general. Every change is a proposal that needs explicit confirmation.
- **Jira:** answered from the bundled sprint-board document [`knowledge/BHC-PPM_Sprint_Board_Knowledge_Base.md`](knowledge/BHC-PPM_Sprint_Board_Knowledge_Base.md) (read-only). Live Jira is not used.
- **ServiceNow:** live reads of requests and approvals; approve/reject only after confirmation.
- **Voice:** Azure AI Foundry **Voice Live**, relayed through the backend so the Azure key never reaches the browser (`app/api/voice_azure.py`). Tools run on the server (`app/services/voice_tools.py`).
- **Profiles:** the web app sends `X-Persona: developer | product-owner | tech-lead`. See `IMPLEMENTATION_PLAN.md` for every endpoint and payload.

## Local development

```sh
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env        # then fill in real values; keep .env private
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Apply the SQL files in `sql/` to your Supabase project (and enable anonymous sign-ins). Voice needs the three `AZURE_SPEECH_VOICE_*` settings; `AZURE_SPEECH_VOICE_DEPLOYMENT_MODEL` must be a Voice Live **model name** such as `gpt-realtime`.

## Before deploying publicly

There is no sign-in: anyone who can reach the API can act as any profile. Keep it on a private network (or add authentication), configure HTTPS and per-user rate limits at the edge, and remember CORS is not authentication.
