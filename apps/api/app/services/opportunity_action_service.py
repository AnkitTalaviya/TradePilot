from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.opportunity_action import DismissedOpportunity, SavedOpportunity
from app.providers.base import TradingDataProvider
from app.providers.registry import get_data_provider
from app.schemas.common import SetupType
from app.schemas.opportunity_actions import (
    OpportunityActionCreateRequest,
    OpportunityActionItem,
    OpportunityActionsResponse,
    OpportunityActionUpdateRequest,
)
from app.services.news_service import NewsService
from app.services.scanner_service import ScannerService
from app.utils.time import utc_now, utc_now_iso


@dataclass(frozen=True)
class OpportunitySnapshot:
    symbol: str
    name: str
    score: int
    setup_type: SetupType
    explanation: str
    source_timestamp: datetime


class OpportunityActionService:
    def __init__(
        self,
        session: AsyncSession,
        provider: TradingDataProvider | None = None,
        scanner_service: ScannerService | None = None,
        news_service: NewsService | None = None,
    ) -> None:
        self.session = session
        self.provider = provider or get_data_provider()
        self.news_service = news_service or NewsService(self.provider)
        self.scanner_service = scanner_service or ScannerService(
            provider=self.provider,
            news_service=self.news_service,
        )

    async def list_saved(self) -> OpportunityActionsResponse:
        result = await self.session.execute(
            select(SavedOpportunity).order_by(SavedOpportunity.saved_at.desc())
        )
        items = result.scalars().all()
        return OpportunityActionsResponse(
            timestamp=utc_now_iso(),
            items=[self._serialize_saved(item) for item in items],
        )

    async def list_dismissed(self) -> OpportunityActionsResponse:
        result = await self.session.execute(
            select(DismissedOpportunity).order_by(DismissedOpportunity.dismissed_at.desc())
        )
        items = result.scalars().all()
        return OpportunityActionsResponse(
            timestamp=utc_now_iso(),
            items=[self._serialize_dismissed(item) for item in items],
        )

    async def save_opportunity(
        self, symbol: str, payload: OpportunityActionCreateRequest
    ) -> OpportunityActionItem:
        snapshot = self._lookup_snapshot(symbol)
        existing = await self.session.execute(
            select(SavedOpportunity).where(SavedOpportunity.symbol == snapshot.symbol)
        )
        record = existing.scalar_one_or_none()

        if record is None:
            record = SavedOpportunity(
                symbol=snapshot.symbol,
                name=snapshot.name,
                score=snapshot.score,
                setup_type=snapshot.setup_type,
                explanation=snapshot.explanation,
                note=payload.note,
                source_timestamp=snapshot.source_timestamp,
            )
            self.session.add(record)
        else:
            record.name = snapshot.name
            record.score = snapshot.score
            record.setup_type = snapshot.setup_type
            record.explanation = snapshot.explanation
            record.source_timestamp = snapshot.source_timestamp
            if payload.note is not None:
                record.note = payload.note

        dismissed = await self.session.execute(
            select(DismissedOpportunity).where(DismissedOpportunity.symbol == snapshot.symbol)
        )
        dismissed_record = dismissed.scalar_one_or_none()
        if dismissed_record is not None:
            await self.session.delete(dismissed_record)

        await self.session.commit()
        await self.session.refresh(record)
        return self._serialize_saved(record)

    async def dismiss_opportunity(
        self, symbol: str, payload: OpportunityActionCreateRequest
    ) -> OpportunityActionItem:
        snapshot = self._lookup_snapshot(symbol)
        existing = await self.session.execute(
            select(DismissedOpportunity).where(DismissedOpportunity.symbol == snapshot.symbol)
        )
        record = existing.scalar_one_or_none()

        if record is None:
            record = DismissedOpportunity(
                symbol=snapshot.symbol,
                name=snapshot.name,
                score=snapshot.score,
                setup_type=snapshot.setup_type,
                explanation=snapshot.explanation,
                note=payload.note,
                source_timestamp=snapshot.source_timestamp,
            )
            self.session.add(record)
        else:
            record.name = snapshot.name
            record.score = snapshot.score
            record.setup_type = snapshot.setup_type
            record.explanation = snapshot.explanation
            record.source_timestamp = snapshot.source_timestamp
            if payload.note is not None:
                record.note = payload.note

        saved = await self.session.execute(
            select(SavedOpportunity).where(SavedOpportunity.symbol == snapshot.symbol)
        )
        saved_record = saved.scalar_one_or_none()
        if saved_record is not None:
            await self.session.delete(saved_record)

        await self.session.commit()
        await self.session.refresh(record)
        return self._serialize_dismissed(record)

    async def update_saved(
        self, opportunity_id: str, payload: OpportunityActionUpdateRequest
    ) -> OpportunityActionItem:
        result = await self.session.execute(
            select(SavedOpportunity).where(SavedOpportunity.id == opportunity_id)
        )
        record = result.scalar_one_or_none()
        if record is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Saved opportunity not found.",
            )

        record.note = payload.note
        await self.session.commit()
        await self.session.refresh(record)
        return self._serialize_saved(record)

    async def update_dismissed(
        self, opportunity_id: str, payload: OpportunityActionUpdateRequest
    ) -> OpportunityActionItem:
        result = await self.session.execute(
            select(DismissedOpportunity).where(DismissedOpportunity.id == opportunity_id)
        )
        record = result.scalar_one_or_none()
        if record is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Dismissed opportunity not found.",
            )

        record.note = payload.note
        await self.session.commit()
        await self.session.refresh(record)
        return self._serialize_dismissed(record)

    def _lookup_snapshot(self, symbol: str) -> OpportunitySnapshot:
        normalized_symbol = symbol.strip().upper()
        candidate = self.scanner_service.get_ranked_candidate(normalized_symbol)

        if candidate is not None:
            return OpportunitySnapshot(
                symbol=candidate.symbol,
                name=candidate.name,
                score=candidate.score,
                setup_type=candidate.setup_type,
                explanation=candidate.explanation,
                source_timestamp=utc_now(),
            )

        provider_snapshot = self.provider.get_symbol_snapshot(normalized_symbol)
        if provider_snapshot is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Symbol is not available from the active provider universe.",
            )

        return OpportunitySnapshot(
            symbol=provider_snapshot.symbol,
            name=provider_snapshot.name,
            score=50,
            setup_type=SetupType.TREND_CONTINUATION,
            explanation="Manual action captured from the current provider snapshot.",
            source_timestamp=utc_now(),
        )

    def _serialize_saved(self, item: SavedOpportunity) -> OpportunityActionItem:
        return OpportunityActionItem(
            id=item.id,
            symbol=item.symbol,
            name=item.name,
            score=item.score,
            setup_type=item.setup_type,
            explanation=item.explanation,
            note=item.note,
            source_timestamp=item.source_timestamp.isoformat(),
            saved_at=item.saved_at.isoformat(),
        )

    def _serialize_dismissed(self, item: DismissedOpportunity) -> OpportunityActionItem:
        return OpportunityActionItem(
            id=item.id,
            symbol=item.symbol,
            name=item.name,
            score=item.score,
            setup_type=item.setup_type,
            explanation=item.explanation,
            note=item.note,
            source_timestamp=item.source_timestamp.isoformat(),
            dismissed_at=item.dismissed_at.isoformat(),
        )
