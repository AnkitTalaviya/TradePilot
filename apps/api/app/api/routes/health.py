from fastapi import APIRouter

from app.schemas.health import HealthResponse
from app.services.system import build_health_report

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse, summary="Application health")
async def healthcheck() -> HealthResponse:
    return build_health_report()
