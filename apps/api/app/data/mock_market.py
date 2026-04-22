from __future__ import annotations

from dataclasses import dataclass

from app.schemas.common import MarketCapBucket, MarketStatus, RiskRegime, SetupType


@dataclass(frozen=True)
class RawIndexSnapshot:
    price: float
    change: float
    change_percent: float


@dataclass(frozen=True)
class RawMarketOverview:
    market_status: MarketStatus
    indices: dict[str, RawIndexSnapshot]
    breadth: dict[str, int]
    volatility_symbol: str
    volatility_value: float
    volatility_change_percent: float
    top_sector_today: str
    risk_regime: RiskRegime


@dataclass(frozen=True)
class RawMover:
    symbol: str
    name: str
    price: float
    change_percent: float
    volume: int
    relative_volume: float
    sector: str
    market_cap_bucket: MarketCapBucket


@dataclass(frozen=True)
class RawScannerCandidate:
    symbol: str
    name: str
    price: float
    change_percent: float
    volume: int
    relative_volume: float
    sector: str
    market_cap_bucket: MarketCapBucket
    setup_type: SetupType
    liquidity_score: int
    volatility_score: int
    extension_score: int


class MockMarketDataProvider:
    def __init__(self) -> None:
        self._overview = RawMarketOverview(
            market_status=MarketStatus.MOCK,
            indices={
                "SPY": RawIndexSnapshot(price=517.42, change=0.86, change_percent=0.17),
                "QQQ": RawIndexSnapshot(price=442.18, change=2.41, change_percent=0.55),
                "DIA": RawIndexSnapshot(price=389.11, change=-0.32, change_percent=-0.08),
                "IWM": RawIndexSnapshot(price=207.62, change=1.94, change_percent=0.94),
            },
            breadth={"advancers": 3421, "decliners": 1817, "unchanged": 306},
            volatility_symbol="VIX",
            volatility_value=15.8,
            volatility_change_percent=-4.9,
            top_sector_today="Semiconductors",
            risk_regime=RiskRegime.RISK_ON,
        )

        self._top_gainers = (
            RawMover(
                symbol="SMCI",
                name="Super Micro Computer",
                price=924.70,
                change_percent=7.8,
                volume=14_100_000,
                relative_volume=3.1,
                sector="Semiconductors",
                market_cap_bucket=MarketCapBucket.LARGE,
            ),
            RawMover(
                symbol="RDDT",
                name="Reddit",
                price=57.42,
                change_percent=6.2,
                volume=10_600_000,
                relative_volume=2.9,
                sector="Internet",
                market_cap_bucket=MarketCapBucket.MID,
            ),
            RawMover(
                symbol="HOOD",
                name="Robinhood Markets",
                price=18.72,
                change_percent=5.6,
                volume=29_400_000,
                relative_volume=2.7,
                sector="Capital Markets",
                market_cap_bucket=MarketCapBucket.MID,
            ),
            RawMover(
                symbol="PLTR",
                name="Palantir Technologies",
                price=25.36,
                change_percent=4.2,
                volume=78_100_000,
                relative_volume=2.4,
                sector="Software",
                market_cap_bucket=MarketCapBucket.LARGE,
            ),
            RawMover(
                symbol="ELF",
                name="e.l.f. Beauty",
                price=191.25,
                change_percent=3.9,
                volume=3_200_000,
                relative_volume=1.9,
                sector="Consumer Staples",
                market_cap_bucket=MarketCapBucket.MID,
            ),
        )

        self._top_losers = (
            RawMover(
                symbol="ENPH",
                name="Enphase Energy",
                price=109.34,
                change_percent=-5.1,
                volume=8_500_000,
                relative_volume=2.2,
                sector="Solar",
                market_cap_bucket=MarketCapBucket.MID,
            ),
            RawMover(
                symbol="MRNA",
                name="Moderna",
                price=105.26,
                change_percent=-4.7,
                volume=6_400_000,
                relative_volume=1.8,
                sector="Biotechnology",
                market_cap_bucket=MarketCapBucket.LARGE,
            ),
            RawMover(
                symbol="TSLA",
                name="Tesla",
                price=167.43,
                change_percent=-3.9,
                volume=86_500_000,
                relative_volume=1.7,
                sector="Automobiles",
                market_cap_bucket=MarketCapBucket.MEGA,
            ),
            RawMover(
                symbol="CVNA",
                name="Carvana",
                price=112.38,
                change_percent=-3.3,
                volume=5_800_000,
                relative_volume=2.0,
                sector="Consumer Discretionary",
                market_cap_bucket=MarketCapBucket.MID,
            ),
            RawMover(
                symbol="NIO",
                name="NIO",
                price=4.68,
                change_percent=-2.8,
                volume=38_400_000,
                relative_volume=1.6,
                sector="Automobiles",
                market_cap_bucket=MarketCapBucket.SMALL,
            ),
        )

        self._most_active = (
            RawMover(
                symbol="NVDA",
                name="NVIDIA",
                price=938.42,
                change_percent=3.8,
                volume=61_200_000,
                relative_volume=1.9,
                sector="Semiconductors",
                market_cap_bucket=MarketCapBucket.MEGA,
            ),
            RawMover(
                symbol="TSLA",
                name="Tesla",
                price=167.43,
                change_percent=-3.9,
                volume=86_500_000,
                relative_volume=1.7,
                sector="Automobiles",
                market_cap_bucket=MarketCapBucket.MEGA,
            ),
            RawMover(
                symbol="PLTR",
                name="Palantir Technologies",
                price=25.36,
                change_percent=4.2,
                volume=78_100_000,
                relative_volume=2.4,
                sector="Software",
                market_cap_bucket=MarketCapBucket.LARGE,
            ),
            RawMover(
                symbol="AAPL",
                name="Apple",
                price=189.77,
                change_percent=0.6,
                volume=52_600_000,
                relative_volume=1.1,
                sector="Technology Hardware",
                market_cap_bucket=MarketCapBucket.MEGA,
            ),
            RawMover(
                symbol="AMD",
                name="Advanced Micro Devices",
                price=171.44,
                change_percent=2.9,
                volume=52_800_000,
                relative_volume=1.8,
                sector="Semiconductors",
                market_cap_bucket=MarketCapBucket.LARGE,
            ),
        )

        self._scanner_candidates = (
            RawScannerCandidate(
                symbol="NVDA",
                name="NVIDIA",
                price=938.42,
                change_percent=3.8,
                volume=61_200_000,
                relative_volume=1.9,
                sector="Semiconductors",
                market_cap_bucket=MarketCapBucket.MEGA,
                setup_type=SetupType.RELATIVE_STRENGTH,
                liquidity_score=97,
                volatility_score=66,
                extension_score=58,
            ),
            RawScannerCandidate(
                symbol="AMD",
                name="Advanced Micro Devices",
                price=171.44,
                change_percent=2.9,
                volume=52_800_000,
                relative_volume=1.8,
                sector="Semiconductors",
                market_cap_bucket=MarketCapBucket.LARGE,
                setup_type=SetupType.PULLBACK_CONTINUATION,
                liquidity_score=92,
                volatility_score=61,
                extension_score=44,
            ),
            RawScannerCandidate(
                symbol="PLTR",
                name="Palantir Technologies",
                price=25.36,
                change_percent=4.2,
                volume=78_100_000,
                relative_volume=2.4,
                sector="Software",
                market_cap_bucket=MarketCapBucket.LARGE,
                setup_type=SetupType.BREAKOUT_CONTINUATION,
                liquidity_score=90,
                volatility_score=58,
                extension_score=49,
            ),
            RawScannerCandidate(
                symbol="HOOD",
                name="Robinhood Markets",
                price=18.72,
                change_percent=5.6,
                volume=29_400_000,
                relative_volume=2.7,
                sector="Capital Markets",
                market_cap_bucket=MarketCapBucket.MID,
                setup_type=SetupType.CATALYST_BREAKOUT,
                liquidity_score=79,
                volatility_score=74,
                extension_score=71,
            ),
            RawScannerCandidate(
                symbol="UBER",
                name="Uber Technologies",
                price=79.14,
                change_percent=2.1,
                volume=16_800_000,
                relative_volume=1.5,
                sector="Internet",
                market_cap_bucket=MarketCapBucket.LARGE,
                setup_type=SetupType.TREND_CONTINUATION,
                liquidity_score=84,
                volatility_score=54,
                extension_score=41,
            ),
            RawScannerCandidate(
                symbol="ELF",
                name="e.l.f. Beauty",
                price=191.25,
                change_percent=3.9,
                volume=3_200_000,
                relative_volume=1.9,
                sector="Consumer Staples",
                market_cap_bucket=MarketCapBucket.MID,
                setup_type=SetupType.GAP_CONTINUATION,
                liquidity_score=62,
                volatility_score=66,
                extension_score=63,
            ),
            RawScannerCandidate(
                symbol="SMCI",
                name="Super Micro Computer",
                price=924.70,
                change_percent=7.8,
                volume=14_100_000,
                relative_volume=3.1,
                sector="Semiconductors",
                market_cap_bucket=MarketCapBucket.LARGE,
                setup_type=SetupType.MOMENTUM_BREAKOUT,
                liquidity_score=71,
                volatility_score=83,
                extension_score=88,
            ),
            RawScannerCandidate(
                symbol="RDDT",
                name="Reddit",
                price=57.42,
                change_percent=6.2,
                volume=10_600_000,
                relative_volume=2.9,
                sector="Internet",
                market_cap_bucket=MarketCapBucket.MID,
                setup_type=SetupType.RELATIVE_STRENGTH,
                liquidity_score=74,
                volatility_score=76,
                extension_score=79,
            ),
            RawScannerCandidate(
                symbol="XOM",
                name="Exxon Mobil",
                price=118.23,
                change_percent=-1.1,
                volume=18_200_000,
                relative_volume=1.2,
                sector="Energy",
                market_cap_bucket=MarketCapBucket.MEGA,
                setup_type=SetupType.MEAN_REVERSION_WATCH,
                liquidity_score=93,
                volatility_score=43,
                extension_score=26,
            ),
            RawScannerCandidate(
                symbol="TSLA",
                name="Tesla",
                price=167.43,
                change_percent=-3.9,
                volume=86_500_000,
                relative_volume=1.7,
                sector="Automobiles",
                market_cap_bucket=MarketCapBucket.MEGA,
                setup_type=SetupType.PULLBACK_CONTINUATION,
                liquidity_score=95,
                volatility_score=82,
                extension_score=68,
            ),
        )

        self._sector_strengths = {
            "Semiconductors": 88,
            "Software": 74,
            "Capital Markets": 68,
            "Internet": 65,
            "Consumer Staples": 61,
            "Energy": 43,
            "Automobiles": 39,
            "Solar": 34,
            "Biotechnology": 46,
            "Technology Hardware": 58,
        }

    def get_market_overview(self) -> RawMarketOverview:
        return self._overview

    def get_top_movers(self) -> dict[str, list[RawMover]]:
        return {
            "top_gainers": list(self._top_gainers),
            "top_losers": list(self._top_losers),
            "most_active": list(self._most_active),
        }

    def get_scanner_candidates(self) -> list[RawScannerCandidate]:
        return list(self._scanner_candidates)

    def get_sector_strengths(self) -> dict[str, int]:
        return dict(self._sector_strengths)
