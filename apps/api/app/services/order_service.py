from __future__ import annotations

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.paper_trading import PaperOrder, PaperPosition
from app.providers.base import TradingDataProvider
from app.providers.registry import get_data_provider
from app.schemas.common import PaperOrderSide, PaperPositionStatus
from app.schemas.paper import PaperOrderPlacementResponse, PaperOrderRequest
from app.services.portfolio_service import PortfolioService
from app.utils.time import utc_now


class OrderService:
    def __init__(
        self,
        session: AsyncSession,
        provider: TradingDataProvider | None = None,
        portfolio_service: PortfolioService | None = None,
    ) -> None:
        self.session = session
        self.provider = provider or get_data_provider()
        self.portfolio_service = portfolio_service or PortfolioService(session, self.provider)

    async def place_buy_order(self, payload: PaperOrderRequest) -> PaperOrderPlacementResponse:
        account = await self.portfolio_service.get_primary_account()
        snapshot = self.provider.get_symbol_snapshot(payload.symbol)

        if snapshot is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Symbol is not available from the active provider.",
            )

        gross_value = round(snapshot.price * payload.quantity, 2)
        if gross_value > account.cash_balance:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Insufficient cash to execute the simulated buy order.",
            )

        position = await self.portfolio_service.get_open_position(payload.symbol)
        if position is None:
            position = PaperPosition(
                account_id=account.id,
                symbol=snapshot.symbol,
                name=snapshot.name,
                quantity=payload.quantity,
                average_entry_price=snapshot.price,
                status=PaperPositionStatus.OPEN,
            )
            self.session.add(position)
        else:
            total_cost = (position.average_entry_price * position.quantity) + gross_value
            total_quantity = position.quantity + payload.quantity
            position.average_entry_price = total_cost / total_quantity
            position.quantity = total_quantity
            position.status = PaperPositionStatus.OPEN
            position.closed_at = None

        account.cash_balance = round(account.cash_balance - gross_value, 2)

        order = PaperOrder(
            account_id=account.id,
            symbol=snapshot.symbol,
            name=snapshot.name,
            side=PaperOrderSide.BUY,
            quantity=payload.quantity,
            executed_price=snapshot.price,
            gross_value=gross_value,
            note=payload.note,
        )
        self.session.add(order)
        await self.session.commit()
        await self.session.refresh(order)

        return PaperOrderPlacementResponse(
            message=f"Bought {payload.quantity} shares of {snapshot.symbol}.",
            order=self.portfolio_service._serialize_order(order),
            summary=await self.portfolio_service.get_summary(),
        )

    async def place_sell_order(self, payload: PaperOrderRequest) -> PaperOrderPlacementResponse:
        account = await self.portfolio_service.get_primary_account()
        snapshot = self.provider.get_symbol_snapshot(payload.symbol)

        if snapshot is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Symbol is not available from the active provider.",
            )

        position = await self.portfolio_service.get_open_position(payload.symbol)
        if position is None or position.quantity <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No open position is available for that symbol.",
            )

        if payload.quantity > position.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot sell more shares than the current open position size.",
            )

        gross_value = round(snapshot.price * payload.quantity, 2)
        realized_pnl = round((snapshot.price - position.average_entry_price) * payload.quantity, 2)

        account.cash_balance = round(account.cash_balance + gross_value, 2)
        account.realized_pnl = round(account.realized_pnl + realized_pnl, 2)
        position.realized_pnl = round(position.realized_pnl + realized_pnl, 2)
        position.quantity -= payload.quantity

        if position.quantity == 0:
            position.status = PaperPositionStatus.CLOSED
            position.closed_at = utc_now()

        order = PaperOrder(
            account_id=account.id,
            symbol=snapshot.symbol,
            name=snapshot.name,
            side=PaperOrderSide.SELL,
            quantity=payload.quantity,
            executed_price=snapshot.price,
            gross_value=gross_value,
            realized_pnl=realized_pnl,
            note=payload.note,
        )
        self.session.add(order)
        await self.session.commit()
        await self.session.refresh(order)

        return PaperOrderPlacementResponse(
            message=f"Sold {payload.quantity} shares of {snapshot.symbol}.",
            order=self.portfolio_service._serialize_order(order),
            summary=await self.portfolio_service.get_summary(),
        )
