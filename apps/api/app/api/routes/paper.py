from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db_session
from app.schemas.paper import (
    PaperOrderPlacementResponse,
    PaperOrderRequest,
    PaperOrdersResponse,
    PaperPositionsResponse,
    PaperSummaryResponse,
)
from app.services.order_service import OrderService
from app.services.portfolio_service import PortfolioService

router = APIRouter(prefix="/paper", tags=["paper"])
DbSession = Annotated[AsyncSession, Depends(get_db_session)]


@router.get("/summary", response_model=PaperSummaryResponse, summary="Paper account summary")
async def get_paper_summary(
    session: DbSession,
) -> PaperSummaryResponse:
    return await PortfolioService(session).get_summary()


@router.get("/positions", response_model=PaperPositionsResponse, summary="Paper positions")
async def get_paper_positions(
    session: DbSession,
) -> PaperPositionsResponse:
    return await PortfolioService(session).get_positions()


@router.get("/orders", response_model=PaperOrdersResponse, summary="Paper order history")
async def get_paper_orders(
    session: DbSession,
) -> PaperOrdersResponse:
    return await PortfolioService(session).get_orders()


@router.post("/orders/buy", response_model=PaperOrderPlacementResponse, summary="Buy at market")
async def place_buy_order(
    payload: PaperOrderRequest,
    session: DbSession,
) -> PaperOrderPlacementResponse:
    return await OrderService(session).place_buy_order(payload)


@router.post("/orders/sell", response_model=PaperOrderPlacementResponse, summary="Sell at market")
async def place_sell_order(
    payload: PaperOrderRequest,
    session: DbSession,
) -> PaperOrderPlacementResponse:
    return await OrderService(session).place_sell_order(payload)
