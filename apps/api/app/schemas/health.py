from typing import Literal

from pydantic import BaseModel


class ServiceStatus(BaseModel):
    status: Literal["online", "ready", "configured", "staged"]
    detail: str


class HealthResponse(BaseModel):
    name: str
    environment: str
    version: str
    status: Literal["ok"]
    timestamp: str
    services: dict[str, ServiceStatus]
