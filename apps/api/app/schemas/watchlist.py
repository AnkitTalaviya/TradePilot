from pydantic import BaseModel, Field, field_validator


class WatchlistSummary(BaseModel):
    id: str
    name: str
    is_default: bool
    item_count: int
    created_at: str
    updated_at: str


class WatchlistsResponse(BaseModel):
    timestamp: str
    watchlists: list[WatchlistSummary]


class WatchlistItemSnapshot(BaseModel):
    price: float | None = None
    change_percent: float | None = None
    sentiment_score: int | None = None
    score: int | None = None
    sector: str | None = None


class WatchlistItemResponse(BaseModel):
    id: str
    symbol: str
    added_at: str
    note: str | None = None
    snapshot: WatchlistItemSnapshot | None = None


class WatchlistDetailResponse(BaseModel):
    id: str
    name: str
    is_default: bool
    created_at: str
    updated_at: str
    items: list[WatchlistItemResponse]


class WatchlistCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=80)

    @field_validator("name")
    @classmethod
    def normalize_name(cls, value: str) -> str:
        return value.strip()


class WatchlistUpdateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=80)

    @field_validator("name")
    @classmethod
    def normalize_name(cls, value: str) -> str:
        return value.strip()


class WatchlistItemCreateRequest(BaseModel):
    symbol: str = Field(min_length=1, max_length=16)
    note: str | None = Field(default=None, max_length=300)

    @field_validator("symbol")
    @classmethod
    def normalize_symbol(cls, value: str) -> str:
        return value.strip().upper()

    @field_validator("note")
    @classmethod
    def normalize_note(cls, value: str | None) -> str | None:
        return value.strip() if isinstance(value, str) and value.strip() else None


class WatchlistItemUpdateRequest(BaseModel):
    note: str | None = Field(default=None, max_length=300)

    @field_validator("note")
    @classmethod
    def normalize_note(cls, value: str | None) -> str | None:
        return value.strip() if isinstance(value, str) and value.strip() else None
