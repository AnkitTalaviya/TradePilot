from pydantic import BaseModel

from app.schemas.common import SetupType


class OpportunityItem(BaseModel):
    symbol: str
    name: str
    score: int
    rank: int
    setup_type: SetupType
    sentiment_score: int
    momentum_score: int
    volume_score: int
    sector_strength_score: int
    risk_score: int
    explanation: str
    key_reasons: list[str]
    warning_flags: list[str]
    confidence: int


class TopOpportunitiesResponse(BaseModel):
    timestamp: str
    items: list[OpportunityItem]
