from dataclasses import dataclass
from statistics import mean

from app.data.mock_news import MockNewsProvider
from app.schemas.news import NewsItem, NewsLatestResponse
from app.utils.time import minutes_ago_iso, utc_now_iso


@dataclass(frozen=True)
class SymbolNewsSignal:
    sentiment_score: int
    article_count: int


class NewsService:
    def __init__(self, provider: MockNewsProvider | None = None) -> None:
        self.provider = provider or MockNewsProvider()

    def get_latest_news(self) -> NewsLatestResponse:
        raw_items = self.provider.get_latest_news()

        return NewsLatestResponse(
            timestamp=utc_now_iso(),
            items=[
                NewsItem(
                    id=item.id,
                    headline=item.headline,
                    source=item.source,
                    published_at=minutes_ago_iso(item.minutes_ago),
                    summary=item.summary,
                    related_symbols=list(item.related_symbols),
                    sentiment=item.sentiment,
                    sentiment_score=item.sentiment_score,
                    catalyst_type=item.catalyst_type,
                )
                for item in raw_items
            ],
        )

    def get_symbol_news_signals(self) -> dict[str, SymbolNewsSignal]:
        sentiment_map: dict[str, list[int]] = {}

        for item in self.provider.get_latest_news():
            for symbol in item.related_symbols:
                sentiment_map.setdefault(symbol, []).append(item.sentiment_score)

        return {
            symbol: SymbolNewsSignal(
                sentiment_score=int(round(mean(scores))),
                article_count=len(scores),
            )
            for symbol, scores in sentiment_map.items()
        }
