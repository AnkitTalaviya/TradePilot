from app.providers.base import TradingDataProvider
from app.providers.registry import get_data_provider
from app.schemas.scanner import ScannerCandidate, ScannerCandidatesResponse
from app.services.news_service import NewsService
from app.services.scoring import ScoredCandidate, ScoreInput, rank_candidates, score_candidate
from app.utils.time import utc_now_iso


class ScannerService:
    def __init__(
        self,
        provider: TradingDataProvider | None = None,
        news_service: NewsService | None = None,
    ) -> None:
        self.provider = provider or get_data_provider()
        self.news_service = news_service or NewsService(self.provider)

    def build_ranked_candidates(self) -> list[ScoredCandidate]:
        sector_strengths = self.provider.get_sector_strengths()
        news_signals = self.news_service.get_symbol_news_signals()
        scored_candidates = []

        for item in self.provider.get_scanner_candidates():
            news_signal = news_signals.get(item.symbol)
            sentiment_score = news_signal.sentiment_score if news_signal else 50

            scored_candidates.append(
                score_candidate(
                    ScoreInput(
                        symbol=item.symbol,
                        name=item.name,
                        price=item.price,
                        change_percent=item.change_percent,
                        volume=item.volume,
                        relative_volume=item.relative_volume,
                        sector=item.sector,
                        market_cap_bucket=item.market_cap_bucket,
                        setup_type=item.setup_type,
                        sentiment_score=sentiment_score,
                        sector_strength_score=sector_strengths.get(item.sector, 50),
                        has_news=news_signal is not None,
                        liquidity_score=item.liquidity_score,
                        volatility_score=item.volatility_score,
                        extension_score=item.extension_score,
                    )
                )
            )

        return rank_candidates(scored_candidates)

    def get_scanner_candidates(self) -> ScannerCandidatesResponse:
        ranked_candidates = self.build_ranked_candidates()

        return ScannerCandidatesResponse(
            timestamp=utc_now_iso(),
            items=[
                ScannerCandidate(
                    symbol=item.symbol,
                    name=item.name,
                    price=item.price,
                    change_percent=item.change_percent,
                    volume=item.volume,
                    relative_volume=item.relative_volume,
                    sentiment_score=item.sentiment_score,
                    setup_type=item.setup_type,
                    score=item.score,
                    has_news=item.has_news,
                    sector=item.sector,
                )
                for item in ranked_candidates
            ],
        )

    def get_ranked_candidate(self, symbol: str) -> ScoredCandidate | None:
        normalized_symbol = symbol.strip().upper()
        return next(
            (item for item in self.build_ranked_candidates() if item.symbol == normalized_symbol),
            None,
        )
