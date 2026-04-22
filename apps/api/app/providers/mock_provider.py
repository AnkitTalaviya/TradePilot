from __future__ import annotations

from app.data.mock_market import MockMarketDataProvider, RawMover, RawScannerCandidate
from app.data.mock_news import MockNewsProvider, RawNewsItem
from app.providers.base import ProviderSymbolSnapshot

INDEX_NAME_MAP = {
    "SPY": "SPDR S&P 500 ETF Trust",
    "QQQ": "Invesco QQQ Trust",
    "DIA": "SPDR Dow Jones Industrial Average ETF Trust",
    "IWM": "iShares Russell 2000 ETF",
}


class MockTradingDataProvider:
    def __init__(
        self,
        market_provider: MockMarketDataProvider | None = None,
        news_provider: MockNewsProvider | None = None,
    ) -> None:
        self.market_provider = market_provider or MockMarketDataProvider()
        self.news_provider = news_provider or MockNewsProvider()

    def get_market_overview(self):
        return self.market_provider.get_market_overview()

    def get_market_movers(self) -> dict[str, list[RawMover]]:
        return self.market_provider.get_top_movers()

    def get_latest_news(self) -> list[RawNewsItem]:
        return self.news_provider.get_latest_news()

    def get_scanner_candidates(self) -> list[RawScannerCandidate]:
        return self.market_provider.get_scanner_candidates()

    def get_sector_strengths(self) -> dict[str, int]:
        return self.market_provider.get_sector_strengths()

    def get_symbol_snapshot(self, symbol: str) -> ProviderSymbolSnapshot | None:
        normalized_symbol = symbol.strip().upper()

        for candidate in self.market_provider.get_scanner_candidates():
            if candidate.symbol == normalized_symbol:
                return ProviderSymbolSnapshot(
                    symbol=candidate.symbol,
                    name=candidate.name,
                    price=candidate.price,
                    change_percent=candidate.change_percent,
                    volume=candidate.volume,
                    relative_volume=candidate.relative_volume,
                    sector=candidate.sector,
                )

        for movers_bucket in self.market_provider.get_top_movers().values():
            for mover in movers_bucket:
                if mover.symbol == normalized_symbol:
                    return ProviderSymbolSnapshot(
                        symbol=mover.symbol,
                        name=mover.name,
                        price=mover.price,
                        change_percent=mover.change_percent,
                        volume=mover.volume,
                        relative_volume=mover.relative_volume,
                        sector=mover.sector,
                    )

        overview = self.market_provider.get_market_overview()
        index_snapshot = overview.indices.get(normalized_symbol)

        if index_snapshot is not None:
            return ProviderSymbolSnapshot(
                symbol=normalized_symbol,
                name=INDEX_NAME_MAP.get(normalized_symbol, normalized_symbol),
                price=index_snapshot.price,
                change_percent=index_snapshot.change_percent,
            )

        return None

    def get_symbol_news(self, symbol: str) -> list[RawNewsItem]:
        normalized_symbol = symbol.strip().upper()
        return [
            item
            for item in self.news_provider.get_latest_news()
            if normalized_symbol in item.related_symbols
        ]
