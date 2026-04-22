from fastapi import APIRouter

from app.schemas.market import MarketMoversResponse, MarketOverviewResponse
from app.services.market_service import MarketService

router = APIRouter(prefix="/market", tags=["market"])


@router.get("/overview", response_model=MarketOverviewResponse, summary="Market overview")
async def get_market_overview() -> MarketOverviewResponse:
    return MarketService().get_market_overview()


@router.get("/movers", response_model=MarketMoversResponse, summary="Top movers")
async def get_market_movers() -> MarketMoversResponse:
    return MarketService().get_market_movers()
