from app.providers.base import TradingDataProvider
from app.providers.registry import get_data_provider
from app.schemas.market import (
    MarketBreadth,
    MarketIndexSnapshot,
    MarketIndices,
    MarketMover,
    MarketMoversResponse,
    MarketOverviewResponse,
    VolatilityProxy,
)
from app.utils.time import utc_now_iso


class MarketService:
    def __init__(self, provider: TradingDataProvider | None = None) -> None:
        self.provider = provider or get_data_provider()

    def get_market_overview(self) -> MarketOverviewResponse:
        overview = self.provider.get_market_overview()

        return MarketOverviewResponse(
            market_status=overview.market_status,
            timestamp=utc_now_iso(),
            indices=MarketIndices(
                SPY=MarketIndexSnapshot(**overview.indices["SPY"].__dict__),
                QQQ=MarketIndexSnapshot(**overview.indices["QQQ"].__dict__),
                DIA=MarketIndexSnapshot(**overview.indices["DIA"].__dict__),
                IWM=MarketIndexSnapshot(**overview.indices["IWM"].__dict__),
            ),
            breadth=MarketBreadth(**overview.breadth),
            volatility_proxy=VolatilityProxy(
                symbol=overview.volatility_symbol,
                value=overview.volatility_value,
                change_percent=overview.volatility_change_percent,
            ),
            top_sector_today=overview.top_sector_today,
            risk_regime=overview.risk_regime,
        )

    def get_market_movers(self) -> MarketMoversResponse:
        movers = self.provider.get_market_movers()

        return MarketMoversResponse(
            timestamp=utc_now_iso(),
            top_gainers=[MarketMover(**item.__dict__) for item in movers["top_gainers"]],
            top_losers=[MarketMover(**item.__dict__) for item in movers["top_losers"]],
            most_active=[MarketMover(**item.__dict__) for item in movers["most_active"]],
        )

    def get_sector_strengths(self) -> dict[str, int]:
        return self.provider.get_sector_strengths()
