from dataclasses import dataclass


@dataclass(frozen=True)
class BackgroundJobDefinition:
    name: str
    queue: str
    description: str


REGISTERED_JOBS: tuple[BackgroundJobDefinition, ...] = (
    BackgroundJobDefinition(
        name="market_scan_refresh",
        queue="scanner",
        description="Refresh ranked market scan candidates from provider adapters.",
    ),
    BackgroundJobDefinition(
        name="news_ingestion_sync",
        queue="news",
        description="Normalize source articles and publish downstream events.",
    ),
    BackgroundJobDefinition(
        name="signal_rebuild",
        queue="signals",
        description="Recalculate explainable signal scores and persistence snapshots.",
    ),
)


def get_registered_jobs() -> list[BackgroundJobDefinition]:
    return list(REGISTERED_JOBS)
