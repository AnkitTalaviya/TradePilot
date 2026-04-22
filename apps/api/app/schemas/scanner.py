from pydantic import BaseModel

from app.schemas.common import SetupType


class ScannerCandidate(BaseModel):
    symbol: str
    name: str
    price: float
    change_percent: float
    volume: int
    relative_volume: float
    sentiment_score: int
    setup_type: SetupType
    score: int
    has_news: bool
    sector: str


class ScannerCandidatesResponse(BaseModel):
    timestamp: str
    items: list[ScannerCandidate]
