from __future__ import annotations

from dataclasses import dataclass

from app.schemas.common import CatalystType, SentimentLabel


@dataclass(frozen=True)
class RawNewsItem:
    id: str
    headline: str
    source: str
    summary: str
    related_symbols: tuple[str, ...]
    sentiment: SentimentLabel
    sentiment_score: int
    catalyst_type: CatalystType
    minutes_ago: int


class MockNewsProvider:
    def __init__(self) -> None:
        self._items = (
            RawNewsItem(
                id="news-001",
                headline=(
                    "NVIDIA supply chain checks point to another firm AI rack demand quarter"
                ),
                source="Reuters",
                summary=(
                    "Channel commentary suggests hyperscaler demand remains firm, "
                    "reinforcing expectations for continued accelerator upside "
                    "into the next enterprise refresh window."
                ),
                related_symbols=("NVDA", "SMCI"),
                sentiment=SentimentLabel.BULLISH,
                sentiment_score=84,
                catalyst_type=CatalystType.PRODUCT,
                minutes_ago=12,
            ),
            RawNewsItem(
                id="news-002",
                headline=(
                    "Palantir expands defense analytics footprint with multi-year platform award"
                ),
                source="Bloomberg",
                summary=(
                    "The contract expansion supports visibility for government "
                    "revenue and keeps the platform narrative constructive "
                    "after recent backlog commentary."
                ),
                related_symbols=("PLTR",),
                sentiment=SentimentLabel.BULLISH,
                sentiment_score=79,
                catalyst_type=CatalystType.GENERAL,
                minutes_ago=21,
            ),
            RawNewsItem(
                id="news-003",
                headline=(
                    "Robinhood option volumes rebound as retail activity accelerates into earnings"
                ),
                source="MarketWatch",
                summary=(
                    "Analysts are watching transaction revenue mix and customer "
                    "engagement trends as options and crypto turnover improve "
                    "from last quarter levels."
                ),
                related_symbols=("HOOD",),
                sentiment=SentimentLabel.BULLISH,
                sentiment_score=73,
                catalyst_type=CatalystType.EARNINGS,
                minutes_ago=33,
            ),
            RawNewsItem(
                id="news-004",
                headline="Fed speakers keep the rate path data dependent as Treasury yields ease",
                source="CNBC",
                summary=(
                    "Macro commentary was measured rather than directional, "
                    "leaving risk assets constructive but still sensitive to "
                    "incoming inflation and labor releases."
                ),
                related_symbols=("SPY", "QQQ", "IWM"),
                sentiment=SentimentLabel.NEUTRAL,
                sentiment_score=54,
                catalyst_type=CatalystType.MACRO,
                minutes_ago=47,
            ),
            RawNewsItem(
                id="news-005",
                headline=(
                    "AMD outlines next MI accelerator roadmap with broader cloud deployment targets"
                ),
                source="The Wall Street Journal",
                summary=(
                    "Product messaging focused on model deployment scale, "
                    "software cadence, and customer validation timelines across "
                    "large cloud and enterprise accounts."
                ),
                related_symbols=("AMD",),
                sentiment=SentimentLabel.BULLISH,
                sentiment_score=76,
                catalyst_type=CatalystType.PRODUCT,
                minutes_ago=58,
            ),
            RawNewsItem(
                id="news-006",
                headline=(
                    "e.l.f. Beauty sees fresh target hikes after stronger specialty retail checks"
                ),
                source="Barron's",
                summary=(
                    "Analyst commentary highlighted healthy sell-through "
                    "trends, stable promotional cadence, and resilient "
                    "category share gains heading into the next print."
                ),
                related_symbols=("ELF",),
                sentiment=SentimentLabel.BULLISH,
                sentiment_score=69,
                catalyst_type=CatalystType.ANALYST,
                minutes_ago=71,
            ),
            RawNewsItem(
                id="news-007",
                headline=(
                    "Energy complex softens after inventory data undercuts the near-term crude bid"
                ),
                source="Financial Times",
                summary=(
                    "Lower crude enthusiasm pressured integrated energy names "
                    "and reduced sector leadership just as growth groups "
                    "regained sponsorship."
                ),
                related_symbols=("XOM",),
                sentiment=SentimentLabel.BEARISH,
                sentiment_score=36,
                catalyst_type=CatalystType.MACRO,
                minutes_ago=89,
            ),
            RawNewsItem(
                id="news-008",
                headline=(
                    "Tesla margin debate returns ahead of delivery update and pricing commentary"
                ),
                source="Seeking Alpha",
                summary=(
                    "The setup remains active, but analysts are split on "
                    "whether price actions can offset margin pressure and "
                    "competitive discounting in the quarter."
                ),
                related_symbols=("TSLA",),
                sentiment=SentimentLabel.BEARISH,
                sentiment_score=34,
                catalyst_type=CatalystType.EARNINGS,
                minutes_ago=104,
            ),
            RawNewsItem(
                id="news-009",
                headline=(
                    "Uber advertising and membership initiatives continue to "
                    "support platform monetization"
                ),
                source="Yahoo Finance",
                summary=(
                    "Execution on newer monetization layers is helping the "
                    "market focus on earnings durability instead of only "
                    "ride-share volume growth."
                ),
                related_symbols=("UBER",),
                sentiment=SentimentLabel.BULLISH,
                sentiment_score=67,
                catalyst_type=CatalystType.GENERAL,
                minutes_ago=122,
            ),
        )

    def get_latest_news(self) -> list[RawNewsItem]:
        return list(self._items)
