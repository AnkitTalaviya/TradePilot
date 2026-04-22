from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol

from app.data.mock_market import RawMarketOverview, RawMover, RawScannerCandidate
from app.data.mock_news import RawNewsItem


@dataclass(frozen=True)
class ProviderSymbolSnapshot:
    symbol: str
    name: str
    price: float
    change_percent: float
    volume: int | None = None
    relative_volume: float | None = None
    sector: str | None = None


class TradingDataProvider(Protocol):
    def get_market_overview(self) -> RawMarketOverview: ...

    def get_market_movers(self) -> dict[str, list[RawMover]]: ...

    def get_latest_news(self) -> list[RawNewsItem]: ...

    def get_scanner_candidates(self) -> list[RawScannerCandidate]: ...

    def get_sector_strengths(self) -> dict[str, int]: ...

    def get_symbol_snapshot(self, symbol: str) -> ProviderSymbolSnapshot | None: ...

    def get_symbol_news(self, symbol: str) -> list[RawNewsItem]: ...
