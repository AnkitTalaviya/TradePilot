from __future__ import annotations

from dataclasses import dataclass, replace

from app.schemas.common import MarketCapBucket, SetupType


@dataclass(frozen=True)
class ScoreInput:
    symbol: str
    name: str
    price: float
    change_percent: float
    volume: int
    relative_volume: float
    sector: str
    market_cap_bucket: MarketCapBucket
    setup_type: SetupType
    sentiment_score: int
    sector_strength_score: int
    has_news: bool
    liquidity_score: int
    volatility_score: int
    extension_score: int


@dataclass(frozen=True)
class ScoredCandidate:
    symbol: str
    name: str
    price: float
    change_percent: float
    volume: int
    relative_volume: float
    sector: str
    setup_type: SetupType
    has_news: bool
    sentiment_score: int
    momentum_score: int
    volume_score: int
    sector_strength_score: int
    risk_score: int
    score: int
    confidence: int
    explanation: str
    key_reasons: list[str]
    warning_flags: list[str]
    rank: int = 0


def clamp(value: float, lower: float = 0.0, upper: float = 100.0) -> float:
    return max(lower, min(value, upper))


def _calculate_momentum_score(change_percent: float) -> int:
    return int(round(clamp(50 + (change_percent * 7.0))))


def _calculate_volume_score(relative_volume: float) -> int:
    return int(round(clamp(((relative_volume - 0.8) / 2.4) * 100)))


def _market_cap_risk(bucket: MarketCapBucket) -> int:
    mapping = {
        MarketCapBucket.MEGA: 12,
        MarketCapBucket.LARGE: 18,
        MarketCapBucket.MID: 30,
        MarketCapBucket.SMALL: 42,
    }
    return mapping[bucket]


def _build_warning_flags(candidate: ScoreInput) -> list[str]:
    warnings: list[str] = []

    if candidate.volume < 4_000_000 or candidate.liquidity_score < 68:
        warnings.append("Low liquidity")

    if candidate.sentiment_score < 45 and candidate.change_percent > 2:
        warnings.append("Conflicting sentiment")

    if candidate.extension_score >= 72 or candidate.change_percent >= 6:
        warnings.append("Extended move")

    if not candidate.has_news or 45 <= candidate.sentiment_score <= 56:
        warnings.append("Weak news support")

    if candidate.volatility_score >= 74:
        warnings.append("High volatility")

    return warnings


def _build_key_reasons(
    candidate: ScoreInput,
    momentum_score: int,
    volume_score: int,
) -> list[str]:
    reasons: list[str] = []

    if momentum_score >= 78:
        reasons.append("Price momentum is leading the current tape.")
    elif momentum_score >= 62:
        reasons.append("Price action remains constructive versus the broader market.")

    if volume_score >= 72:
        reasons.append("Relative volume confirms broad participation behind the move.")
    elif volume_score >= 55:
        reasons.append("Turnover is running above recent baseline activity.")

    if candidate.sentiment_score >= 68 and candidate.has_news:
        reasons.append("News flow is supportive and reinforces the setup.")

    if candidate.sector_strength_score >= 70:
        reasons.append(f"{candidate.sector} is one of the stronger groups on the day.")

    if not reasons:
        reasons.append(
            "The setup is supported by balanced quality inputs rather than a single factor."
        )

    return reasons[:3]


def _build_explanation(candidate: ScoreInput, key_reasons: list[str], warnings: list[str]) -> str:
    reason_text = " ".join(key_reasons)

    if warnings:
        return (
            f"{candidate.symbol} remains actionable because {reason_text} "
            f"Still, the setup needs monitoring for {warnings[0].lower()}."
        )

    return f"{candidate.symbol} ranks well because {reason_text}"


def score_candidate(candidate: ScoreInput) -> ScoredCandidate:
    momentum_score = _calculate_momentum_score(candidate.change_percent)
    volume_score = _calculate_volume_score(candidate.relative_volume)
    warnings = _build_warning_flags(candidate)

    risk_score = int(
        round(
            clamp(
                (candidate.volatility_score * 0.38)
                + (candidate.extension_score * 0.24)
                + (max(0, 78 - candidate.liquidity_score) * 0.26)
                + (_market_cap_risk(candidate.market_cap_bucket) * 0.12)
                + (8 if not candidate.has_news else 0)
                + (6 if "Conflicting sentiment" in warnings else 0),
                10,
                95,
            )
        )
    )

    score = int(
        round(
            clamp(
                (momentum_score * 0.35)
                + (volume_score * 0.25)
                + (candidate.sentiment_score * 0.20)
                + (candidate.sector_strength_score * 0.20)
                - (risk_score * 0.18)
                + (4 if candidate.has_news else -2),
                0,
                100,
            )
        )
    )

    confidence = int(
        round(
            clamp(
                (score * 0.62) + (candidate.sentiment_score * 0.2) + ((100 - risk_score) * 0.18),
                25,
                95,
            )
        )
    )

    key_reasons = _build_key_reasons(candidate, momentum_score, volume_score)
    explanation = _build_explanation(candidate, key_reasons, warnings)

    return ScoredCandidate(
        symbol=candidate.symbol,
        name=candidate.name,
        price=candidate.price,
        change_percent=candidate.change_percent,
        volume=candidate.volume,
        relative_volume=candidate.relative_volume,
        sector=candidate.sector,
        setup_type=candidate.setup_type,
        has_news=candidate.has_news,
        sentiment_score=candidate.sentiment_score,
        momentum_score=momentum_score,
        volume_score=volume_score,
        sector_strength_score=candidate.sector_strength_score,
        risk_score=risk_score,
        score=score,
        confidence=confidence,
        explanation=explanation,
        key_reasons=key_reasons,
        warning_flags=warnings,
    )


def rank_candidates(candidates: list[ScoredCandidate]) -> list[ScoredCandidate]:
    sorted_candidates = sorted(
        candidates,
        key=lambda item: (-item.score, -item.momentum_score, -item.sentiment_score, item.symbol),
    )

    return [
        replace(candidate, rank=index) for index, candidate in enumerate(sorted_candidates, start=1)
    ]
