from pydantic import BaseModel

from app.schemas.common import MarketCapBucket, MarketStatus, RiskRegime


class MarketIndexSnapshot(BaseModel):
    price: float
    change: float
    change_percent: float


class MarketIndices(BaseModel):
    SPY: MarketIndexSnapshot
    QQQ: MarketIndexSnapshot
    DIA: MarketIndexSnapshot
    IWM: MarketIndexSnapshot


class MarketBreadth(BaseModel):
    advancers: int
    decliners: int
    unchanged: int


class VolatilityProxy(BaseModel):
    symbol: str
    value: float
    change_percent: float


class MarketOverviewResponse(BaseModel):
    market_status: MarketStatus
    timestamp: str
    indices: MarketIndices
    breadth: MarketBreadth
    volatility_proxy: VolatilityProxy
    top_sector_today: str
    risk_regime: RiskRegime


class MarketMover(BaseModel):
    symbol: str
    name: str
    price: float
    change_percent: float
    volume: int
    relative_volume: float
    sector: str
    market_cap_bucket: MarketCapBucket


class MarketMoversResponse(BaseModel):
    timestamp: str
    top_gainers: list[MarketMover]
    top_losers: list[MarketMover]
    most_active: list[MarketMover]
