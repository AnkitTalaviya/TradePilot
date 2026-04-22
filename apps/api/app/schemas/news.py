from pydantic import BaseModel

from app.schemas.common import CatalystType, SentimentLabel


class NewsItem(BaseModel):
    id: str
    headline: str
    source: str
    published_at: str
    summary: str
    related_symbols: list[str]
    sentiment: SentimentLabel
    sentiment_score: int
    catalyst_type: CatalystType


class NewsLatestResponse(BaseModel):
    timestamp: str
    items: list[NewsItem]
