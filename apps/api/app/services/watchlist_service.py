from __future__ import annotations

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.watchlist import Watchlist, WatchlistItem
from app.providers.base import TradingDataProvider
from app.providers.registry import get_data_provider
from app.schemas.common import OperationStatusResponse
from app.schemas.watchlist import (
    WatchlistCreateRequest,
    WatchlistDetailResponse,
    WatchlistItemCreateRequest,
    WatchlistItemResponse,
    WatchlistItemSnapshot,
    WatchlistItemUpdateRequest,
    WatchlistsResponse,
    WatchlistSummary,
    WatchlistUpdateRequest,
)
from app.services.news_service import NewsService
from app.services.scanner_service import ScannerService
from app.utils.time import utc_now_iso


class WatchlistService:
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

    async def list_watchlists(self) -> WatchlistsResponse:
        watchlists = await self._fetch_watchlists()
        return WatchlistsResponse(
            timestamp=utc_now_iso(),
            watchlists=[self._serialize_watchlist_summary(item) for item in watchlists],
        )

    async def get_watchlist(self, watchlist_id: str) -> WatchlistDetailResponse:
        watchlist = await self._get_watchlist_or_404(watchlist_id)
        return self._serialize_watchlist_detail(watchlist)

    async def create_watchlist(self, payload: WatchlistCreateRequest) -> WatchlistDetailResponse:
        existing = await self.session.execute(
            select(Watchlist).where(Watchlist.name == payload.name)
        )
        if existing.scalar_one_or_none() is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A watchlist with that name already exists.",
            )

        has_default = (
            await self.session.execute(select(Watchlist).where(Watchlist.is_default.is_(True)))
        ).scalar_one_or_none()

        watchlist = Watchlist(name=payload.name, is_default=has_default is None)
        self.session.add(watchlist)
        await self.session.commit()
        return await self.get_watchlist(watchlist.id)

    async def update_watchlist(
        self, watchlist_id: str, payload: WatchlistUpdateRequest
    ) -> WatchlistDetailResponse:
        watchlist = await self._get_watchlist_or_404(watchlist_id)

        existing = await self.session.execute(
            select(Watchlist).where(Watchlist.name == payload.name, Watchlist.id != watchlist_id)
        )
        if existing.scalar_one_or_none() is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A watchlist with that name already exists.",
            )

        watchlist.name = payload.name
        await self.session.commit()
        return await self.get_watchlist(watchlist_id)

    async def delete_watchlist(self, watchlist_id: str) -> OperationStatusResponse:
        watchlist = await self._get_watchlist_or_404(watchlist_id)
        was_default = watchlist.is_default
        await self.session.delete(watchlist)
        await self.session.commit()

        if was_default:
            remaining_watchlists = await self._fetch_watchlists()
            if remaining_watchlists:
                remaining_watchlists[0].is_default = True
            else:
                remaining_watchlists = [Watchlist(name="Default Watchlist", is_default=True)]
                self.session.add(remaining_watchlists[0])
            await self.session.commit()

        return OperationStatusResponse(message="Watchlist deleted successfully.")

    async def add_item(
        self, watchlist_id: str, payload: WatchlistItemCreateRequest
    ) -> WatchlistDetailResponse:
        watchlist = await self._get_watchlist_or_404(watchlist_id)

        snapshot = self.provider.get_symbol_snapshot(payload.symbol)
        if snapshot is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Symbol is not available from the active provider.",
            )

        duplicate = next((item for item in watchlist.items if item.symbol == payload.symbol), None)
        if duplicate is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="That symbol is already in the selected watchlist.",
            )

        watchlist.items.append(WatchlistItem(symbol=payload.symbol, note=payload.note))
        await self.session.commit()
        return await self.get_watchlist(watchlist_id)

    async def update_item(
        self,
        watchlist_id: str,
        item_id: str,
        payload: WatchlistItemUpdateRequest,
    ) -> WatchlistItemResponse:
        item = await self._get_watchlist_item_or_404(watchlist_id, item_id)
        item.note = payload.note
        await self.session.commit()
        watchlist = await self._get_watchlist_or_404(watchlist_id)
        return self._serialize_watchlist_detail(watchlist).items[
            next(index for index, current in enumerate(watchlist.items) if current.id == item_id)
        ]

    async def delete_item(self, watchlist_id: str, item_id: str) -> OperationStatusResponse:
        item = await self._get_watchlist_item_or_404(watchlist_id, item_id)
        await self.session.delete(item)
        await self.session.commit()
        return OperationStatusResponse(message="Watchlist item removed.")

    async def _fetch_watchlists(self) -> list[Watchlist]:
        result = await self.session.execute(
            select(Watchlist)
            .options(selectinload(Watchlist.items))
            .order_by(Watchlist.is_default.desc(), Watchlist.created_at.asc())
        )
        return list(result.scalars().unique().all())

    async def _get_watchlist_or_404(self, watchlist_id: str) -> Watchlist:
        result = await self.session.execute(
            select(Watchlist)
            .options(selectinload(Watchlist.items))
            .where(Watchlist.id == watchlist_id)
        )
        watchlist = result.scalar_one_or_none()
        if watchlist is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Watchlist not found.",
            )
        return watchlist

    async def _get_watchlist_item_or_404(self, watchlist_id: str, item_id: str) -> WatchlistItem:
        result = await self.session.execute(
            select(WatchlistItem).where(
                WatchlistItem.id == item_id,
                WatchlistItem.watchlist_id == watchlist_id,
            )
        )
        item = result.scalar_one_or_none()
        if item is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Watchlist item not found.",
            )
        return item

    def _serialize_watchlist_summary(self, watchlist: Watchlist) -> WatchlistSummary:
        return WatchlistSummary(
            id=watchlist.id,
            name=watchlist.name,
            is_default=watchlist.is_default,
            item_count=len(watchlist.items),
            created_at=watchlist.created_at.isoformat(),
            updated_at=watchlist.updated_at.isoformat(),
        )

    def _serialize_watchlist_detail(self, watchlist: Watchlist) -> WatchlistDetailResponse:
        candidate_lookup = {
            item.symbol: item for item in self.scanner_service.build_ranked_candidates()
        }
        news_signals = self.news_service.get_symbol_news_signals()

        items = []
        for item in watchlist.items:
            provider_snapshot = self.provider.get_symbol_snapshot(item.symbol)
            scored_candidate = candidate_lookup.get(item.symbol)
            news_signal = news_signals.get(item.symbol)

            snapshot = WatchlistItemSnapshot(
                price=provider_snapshot.price if provider_snapshot else None,
                change_percent=provider_snapshot.change_percent if provider_snapshot else None,
                sentiment_score=(
                    scored_candidate.sentiment_score
                    if scored_candidate
                    else news_signal.sentiment_score
                    if news_signal
                    else None
                ),
                score=scored_candidate.score if scored_candidate else None,
                sector=(
                    scored_candidate.sector
                    if scored_candidate
                    else provider_snapshot.sector
                    if provider_snapshot
                    else None
                ),
            )

            items.append(
                WatchlistItemResponse(
                    id=item.id,
                    symbol=item.symbol,
                    added_at=item.added_at.isoformat(),
                    note=item.note,
                    snapshot=snapshot,
                )
            )

        return WatchlistDetailResponse(
            id=watchlist.id,
            name=watchlist.name,
            is_default=watchlist.is_default,
            created_at=watchlist.created_at.isoformat(),
            updated_at=watchlist.updated_at.isoformat(),
            items=items,
        )
