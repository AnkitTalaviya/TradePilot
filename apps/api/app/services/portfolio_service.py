from __future__ import annotations

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.paper_trading import PaperAccount, PaperOrder, PaperPosition
from app.providers.base import TradingDataProvider
from app.providers.registry import get_data_provider
from app.schemas.common import PaperPositionStatus
from app.schemas.paper import (
    PaperOrderResponse,
    PaperOrdersResponse,
    PaperPositionResponse,
    PaperPositionsResponse,
    PaperSummaryResponse,
)
from app.utils.time import utc_now_iso


class PortfolioService:
    def __init__(
        self,
        session: AsyncSession,
        provider: TradingDataProvider | None = None,
    ) -> None:
        self.session = session
        self.provider = provider or get_data_provider()

    async def get_summary(self) -> PaperSummaryResponse:
        account = await self.get_primary_account()
        positions = list(account.positions)
        orders = list(account.orders)
        open_positions = [
            item
            for item in positions
            if item.status == PaperPositionStatus.OPEN and item.quantity > 0
        ]
        closed_positions = [
            item
            for item in positions
            if item.status == PaperPositionStatus.CLOSED or item.quantity == 0
        ]

        unrealized_pnl = 0.0
        market_value = 0.0

        for position in open_positions:
            snapshot = self.provider.get_symbol_snapshot(position.symbol)
            last_price = snapshot.price if snapshot else position.average_entry_price
            market_value += last_price * position.quantity
            unrealized_pnl += (last_price - position.average_entry_price) * position.quantity

        equity = account.cash_balance + market_value
        total_return_percent = (
            ((equity - account.starting_cash) / account.starting_cash) * 100
            if account.starting_cash
            else 0.0
        )

        return PaperSummaryResponse(
            account_id=account.id,
            account_name=account.name,
            starting_cash=round(account.starting_cash, 2),
            cash_balance=round(account.cash_balance, 2),
            equity=round(equity, 2),
            realized_pnl=round(account.realized_pnl, 2),
            unrealized_pnl=round(unrealized_pnl, 2),
            total_return_percent=round(total_return_percent, 2),
            open_positions=len(open_positions),
            closed_positions=len(closed_positions),
            orders_count=len(orders),
            timestamp=utc_now_iso(),
        )

    async def get_positions(self) -> PaperPositionsResponse:
        account = await self.get_primary_account()
        open_positions: list[PaperPositionResponse] = []
        closed_positions: list[PaperPositionResponse] = []

        for position in account.positions:
            serialized = self._serialize_position(position)
            if position.status == PaperPositionStatus.OPEN and position.quantity > 0:
                open_positions.append(serialized)
            else:
                closed_positions.append(serialized)

        return PaperPositionsResponse(
            timestamp=utc_now_iso(),
            open_positions=open_positions,
            closed_positions=closed_positions,
        )

    async def get_orders(self) -> PaperOrdersResponse:
        account = await self.get_primary_account()
        return PaperOrdersResponse(
            timestamp=utc_now_iso(),
            items=[self._serialize_order(item) for item in account.orders],
        )

    async def get_primary_account(self) -> PaperAccount:
        result = await self.session.execute(
            select(PaperAccount)
            .options(
                selectinload(PaperAccount.positions),
                selectinload(PaperAccount.orders),
            )
            .order_by(PaperAccount.created_at.asc())
        )
        account = result.scalars().first()
        if account is None:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="No paper trading account is available.",
            )
        return account

    async def get_open_position(self, symbol: str) -> PaperPosition | None:
        account = await self.get_primary_account()
        result = await self.session.execute(
            select(PaperPosition).where(
                PaperPosition.account_id == account.id,
                PaperPosition.symbol == symbol,
                PaperPosition.status == PaperPositionStatus.OPEN,
            )
        )
        return result.scalar_one_or_none()

    def _serialize_position(self, position: PaperPosition) -> PaperPositionResponse:
        snapshot = self.provider.get_symbol_snapshot(position.symbol)
        last_price = snapshot.price if snapshot else None
        market_value = (last_price or position.average_entry_price) * position.quantity
        unrealized_pnl = (
            (last_price or position.average_entry_price) - position.average_entry_price
        ) * position.quantity

        return PaperPositionResponse(
            id=position.id,
            symbol=position.symbol,
            name=position.name,
            quantity=position.quantity,
            average_entry_price=round(position.average_entry_price, 2),
            last_price=round(last_price, 2) if last_price is not None else None,
            market_value=round(market_value, 2),
            realized_pnl=round(position.realized_pnl, 2),
            unrealized_pnl=round(unrealized_pnl, 2),
            status=position.status,
            opened_at=position.opened_at.isoformat(),
            closed_at=position.closed_at.isoformat() if position.closed_at else None,
        )

    def _serialize_order(self, order: PaperOrder) -> PaperOrderResponse:
        return PaperOrderResponse(
            id=order.id,
            symbol=order.symbol,
            name=order.name,
            side=order.side,
            quantity=order.quantity,
            executed_price=round(order.executed_price, 2),
            gross_value=round(order.gross_value, 2),
            realized_pnl=round(order.realized_pnl, 2),
            note=order.note,
            executed_at=order.executed_at.isoformat(),
        )
