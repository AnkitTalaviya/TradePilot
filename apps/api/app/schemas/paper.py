from pydantic import BaseModel, Field, field_validator

from app.schemas.common import PaperOrderSide, PaperPositionStatus


class PaperSummaryResponse(BaseModel):
    account_id: str
    account_name: str
    starting_cash: float
    cash_balance: float
    equity: float
    realized_pnl: float
    unrealized_pnl: float
    total_return_percent: float
    open_positions: int
    closed_positions: int
    orders_count: int
    timestamp: str


class PaperPositionResponse(BaseModel):
    id: str
    symbol: str
    name: str
    quantity: int
    average_entry_price: float
    last_price: float | None = None
    market_value: float
    realized_pnl: float
    unrealized_pnl: float
    status: PaperPositionStatus
    opened_at: str
    closed_at: str | None = None


class PaperPositionsResponse(BaseModel):
    timestamp: str
    open_positions: list[PaperPositionResponse]
    closed_positions: list[PaperPositionResponse]


class PaperOrderResponse(BaseModel):
    id: str
    symbol: str
    name: str
    side: PaperOrderSide
    quantity: int
    executed_price: float
    gross_value: float
    realized_pnl: float
    note: str | None = None
    executed_at: str


class PaperOrdersResponse(BaseModel):
    timestamp: str
    items: list[PaperOrderResponse]


class PaperOrderRequest(BaseModel):
    symbol: str = Field(min_length=1, max_length=16)
    quantity: int = Field(gt=0, le=1_000_000)
    note: str | None = Field(default=None, max_length=300)

    @field_validator("symbol")
    @classmethod
    def normalize_symbol(cls, value: str) -> str:
        return value.strip().upper()

    @field_validator("note")
    @classmethod
    def normalize_note(cls, value: str | None) -> str | None:
        return value.strip() if isinstance(value, str) and value.strip() else None


class PaperOrderPlacementResponse(BaseModel):
    message: str
    order: PaperOrderResponse
    summary: PaperSummaryResponse
