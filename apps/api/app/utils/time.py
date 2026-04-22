from datetime import UTC, datetime, timedelta


def utc_now() -> datetime:
    return datetime.now(UTC)


def utc_now_iso() -> str:
    return utc_now().isoformat()


def minutes_ago_iso(minutes: int) -> str:
    return (utc_now() - timedelta(minutes=minutes)).isoformat()
