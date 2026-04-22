from functools import lru_cache

from app.core.config import settings
from app.providers.base import TradingDataProvider
from app.providers.mock_provider import MockTradingDataProvider


@lru_cache
def get_data_provider() -> TradingDataProvider:
    if settings.data_provider == "mock":
        return MockTradingDataProvider()

    raise ValueError(f"Unsupported data provider: {settings.data_provider}")
