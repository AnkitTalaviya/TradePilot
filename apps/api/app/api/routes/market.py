from fastapi import APIRouter

from app.schemas.market import MarketMoversResponse, MarketOverviewResponse
from app.services.market_service import MarketService

router = APIRouter(prefix="/market", tags=["market"])
market_service = MarketService()


@router.get("/overview", response_model=MarketOverviewResponse, summary="Market overview")
async def get_market_overview() -> MarketOverviewResponse:
    return market_service.get_market_overview()


@router.get("/movers", response_model=MarketMoversResponse, summary="Top movers")
async def get_market_movers() -> MarketMoversResponse:
    return market_service.get_market_movers()
