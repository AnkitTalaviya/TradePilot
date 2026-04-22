from enum import StrEnum


class MarketStatus(StrEnum):
    OPEN = "open"
    CLOSED = "closed"
    PRE_MARKET = "pre-market"
    MOCK = "mock"


class RiskRegime(StrEnum):
    RISK_ON = "risk-on"
    RISK_OFF = "risk-off"
    MIXED = "mixed"


class MarketCapBucket(StrEnum):
    MEGA = "mega"
    LARGE = "large"
    MID = "mid"
    SMALL = "small"


class SentimentLabel(StrEnum):
    BULLISH = "bullish"
    BEARISH = "bearish"
    NEUTRAL = "neutral"


class CatalystType(StrEnum):
    EARNINGS = "earnings"
    ANALYST = "analyst"
    MACRO = "macro"
    PRODUCT = "product"
    LEGAL = "legal"
    M_AND_A = "M&A"
    GENERAL = "general"


class SetupType(StrEnum):
    BREAKOUT_CONTINUATION = "Breakout continuation"
    PULLBACK_CONTINUATION = "Pullback continuation"
    TREND_CONTINUATION = "Trend continuation"
    RELATIVE_STRENGTH = "Relative strength"
    CATALYST_BREAKOUT = "Catalyst breakout"
    GAP_CONTINUATION = "Gap continuation"
    MOMENTUM_BREAKOUT = "Momentum breakout"
    MEAN_REVERSION_WATCH = "Mean reversion watch"
