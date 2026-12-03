from functools import lru_cache

import json

from pydantic import AliasChoices, Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    pinepal_allowed_origins: str = "http://localhost:3000"
    openai_api_key: SecretStr | None = None
    # Base URL for the text assistant's OpenAI calls (chat + intent). Must be OpenAI-compatible.
    openai_base_url: str = "https://api.openai.com/v1"
    openai_model: str = "gpt-4.1"
    openai_intent_model: str = "gpt-4.1-mini"
    jira_client_id: str | None = None
    jira_client_secret: SecretStr | None = None
    jira_redirect_uri: str | None = None
    jira_site_url: str | None = Field(default=None, validation_alias=AliasChoices("JIRA_SITE_URL", "JIRA_CLOUD_SITE_URL"))
    # Azure AI Foundry Voice Live (real-time speech). The backend relays audio, so the key never reaches the browser.
    azure_speech_voice_deployment_model: str | None = None
    azure_speech_voice_base_url: str | None = None
    azure_speech_voice_api_key: SecretStr | None = None
    azure_speech_voice_api_version: str = "2026-04-10"
    azure_speech_voice_name: str = "en-US-AvaMultilingualNeural"
    # ElevenLabs Agents (real-time voice). The backend relays audio, so the API key never reaches the browser.
    elevenlabs_api_key: SecretStr | None = None
    elevenlabs_agent_id: str | None = None
    elevenlabs_api_base_url: str = "https://api.elevenlabs.io"
    # Send PinePal's prompt/first message/language per call. Requires "System prompt", "First message" and
    # "Language" overrides to be enabled in the agent's Security tab; otherwise the agent's own dashboard config is used.
    elevenlabs_use_overrides: bool = False
    servicenow_instance_url: str | None = None
    servicenow_username: str | None = None
    servicenow_password: SecretStr | None = None
    # Optional ServiceNow user names used to scope each persona's approvals.
    servicenow_user_developer: str | None = None
    servicenow_user_product_owner: str | None = None
    servicenow_user_tech_lead: str | None = None
    # Where OAuth callbacks send the browser when a connection finishes.
    frontend_url: str = "http://localhost:3000"
    microsoft_client_id: str | None = None
    microsoft_tenant_id: str = "organizations"
    microsoft_client_secret: SecretStr | None = None
    microsoft_redirect_uri: str | None = None
    microsoft_token_encryption_key: SecretStr | None = None
    supabase_url: str | None = None
    supabase_publishable_key: str | None = None
    supabase_secret_key: SecretStr | None = Field(
        default=None,
        validation_alias=AliasChoices("SUPABASE_SECRET_KEY", "SUPABASE_SECRET_KEYS"),
    )

    @field_validator("supabase_secret_key", mode="before")
    @classmethod
    def normalize_supabase_secret(cls, value):
        # Supabase may expose SUPABASE_SECRET_KEYS as a JSON object of named keys.
        if isinstance(value, str) and value.lstrip().startswith("{"):
            try:
                keys = json.loads(value)
                value = keys.get("default") or next(iter(keys.values()), None)
            except (ValueError, AttributeError):
                return value
        return value

    @property
    def allowed_origins(self) -> list[str]:
        return [origin.strip() for origin in self.pinepal_allowed_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
