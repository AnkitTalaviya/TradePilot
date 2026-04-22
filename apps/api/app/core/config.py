from functools import lru_cache
from pathlib import Path
from typing import Annotated

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = Field(default="TradePilot AI API", validation_alias="APP_NAME")
    app_env: str = Field(default="local", validation_alias="APP_ENV")
    debug: bool = Field(default=True, validation_alias="DEBUG")
    project_version: str = Field(default="0.1.0", validation_alias="PROJECT_VERSION")
    api_v1_prefix: str = Field(default="/api/v1", validation_alias="API_V1_PREFIX")
    log_level: str = Field(default="INFO", validation_alias="LOG_LEVEL")
    data_provider: str = Field(default="mock", validation_alias="DATA_PROVIDER")
    database_url: str = Field(
        default="postgresql+asyncpg://tradepilot:tradepilot@localhost:5432/tradepilot",
        validation_alias="DATABASE_URL",
    )
    redis_url: str = Field(
        default="redis://localhost:6379/0",
        validation_alias="REDIS_URL",
    )
    cors_origins: Annotated[list[str], NoDecode] = Field(
        default_factory=lambda: ["http://localhost:5173"],
        validation_alias="CORS_ORIGINS",
    )
    ws_heartbeat_seconds: int = Field(default=30, validation_alias="WS_HEARTBEAT_SECONDS")

    @field_validator("debug", mode="before")
    @classmethod
    def parse_debug_value(cls, value: bool | str) -> bool:
        if isinstance(value, bool):
            return value

        normalized = value.strip().lower()

        if normalized in {"1", "true", "yes", "on", "debug", "development", "local"}:
            return True

        if normalized in {"0", "false", "no", "off", "release", "prod", "production"}:
            return False

        raise ValueError("Unsupported DEBUG value")

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
