from pydantic import BaseModel, Field, field_validator

from app.schemas.common import SetupType


class OpportunityActionCreateRequest(BaseModel):
    note: str | None = Field(default=None, max_length=300)

    @field_validator("note")
    @classmethod
    def normalize_note(cls, value: str | None) -> str | None:
        return value.strip() if isinstance(value, str) and value.strip() else None


class OpportunityActionUpdateRequest(BaseModel):
    note: str | None = Field(default=None, max_length=300)

    @field_validator("note")
    @classmethod
    def normalize_note(cls, value: str | None) -> str | None:
        return value.strip() if isinstance(value, str) and value.strip() else None


class OpportunityActionItem(BaseModel):
    id: str
    symbol: str
    name: str
    score: int
    setup_type: SetupType
    explanation: str
    note: str | None = None
    source_timestamp: str
    saved_at: str | None = None
    dismissed_at: str | None = None


class OpportunityActionsResponse(BaseModel):
    timestamp: str
    items: list[OpportunityActionItem]
