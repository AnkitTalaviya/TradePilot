from app.core.config import settings
from app.schemas.health import HealthResponse, ServiceStatus
from app.utils.time import utc_now_iso
from app.workers.jobs import get_registered_jobs


def build_health_report() -> HealthResponse:
    background_jobs = get_registered_jobs()

    return HealthResponse(
        name=settings.app_name,
        environment=settings.app_env,
        version=settings.project_version,
        status="ok",
        timestamp=utc_now_iso(),
        services={
            "api": ServiceStatus(
                status="online",
                detail=(
                    "FastAPI application shell is reachable with the "
                    f"{settings.data_provider} data provider."
                ),
            ),
            "database": ServiceStatus(
                status="configured",
                detail=(
                    "SQLAlchemy async session factory is configured for the active database URL."
                ),
            ),
            "redis": ServiceStatus(
                status="configured",
                detail="Redis client scaffold is configured for cache and queue use cases.",
            ),
            "workers": ServiceStatus(
                status="ready",
                detail=f"{len(background_jobs)} background job definitions are registered.",
            ),
            "websockets": ServiceStatus(
                status="ready",
                detail="Realtime websocket placeholder is available at /api/v1/ws/market-stream.",
            ),
        },
    )
