try:  # Trust the OS certificate store (needed behind corporate TLS-inspection proxies); verification stays on.
    import truststore

    truststore.inject_into_ssl()
except ImportError:
    pass

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.daily_briefing import router as daily_briefing_router
from app.api.jira_agent import router as jira_agent_router
from app.api.servicenow import router as servicenow_router
from app.api.voice_azure import router as voice_azure_router
from app.api.voice_elevenlabs import router as voice_elevenlabs_router
from app.api.web import router as web_router
from app.core.config import get_settings
from app.core.persona import PersonaMiddleware

settings = get_settings()

app = FastAPI(
    title="PinePal API",
    version="0.1.0",
    description="Backend services for the Daywell workplace companion app.",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type", "Authorization", "X-Persona", "X-Pinepal-Voice-Token"],
)
app.add_middleware(PersonaMiddleware)
app.include_router(jira_agent_router)
app.include_router(servicenow_router)
app.include_router(voice_azure_router)
app.include_router(voice_elevenlabs_router)
app.include_router(web_router)
app.include_router(daily_briefing_router)


@app.get("/health", tags=["Operations"])
async def health() -> dict[str, str]:
    return {"status": "ok"}
