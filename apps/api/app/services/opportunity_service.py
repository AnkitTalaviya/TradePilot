from app.schemas.opportunities import OpportunityItem, TopOpportunitiesResponse
from app.services.scanner_service import ScannerService
from app.utils.time import utc_now_iso


class OpportunityService:
    def __init__(self, scanner_service: ScannerService | None = None) -> None:
        self.scanner_service = scanner_service or ScannerService()

    def get_top_opportunities(self, limit: int = 5) -> TopOpportunitiesResponse:
        ranked_candidates = self.scanner_service.build_ranked_candidates()[:limit]

        return TopOpportunitiesResponse(
            timestamp=utc_now_iso(),
            items=[
                OpportunityItem(
                    symbol=item.symbol,
                    name=item.name,
                    score=item.score,
                    rank=item.rank,
                    setup_type=item.setup_type,
                    sentiment_score=item.sentiment_score,
                    momentum_score=item.momentum_score,
                    volume_score=item.volume_score,
                    sector_strength_score=item.sector_strength_score,
                    risk_score=item.risk_score,
                    explanation=item.explanation,
                    key_reasons=item.key_reasons,
                    warning_flags=item.warning_flags,
                    confidence=item.confidence,
                )
                for item in ranked_candidates
            ],
        )
