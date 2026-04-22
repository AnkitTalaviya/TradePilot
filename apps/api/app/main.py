from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import settings
from app.core.logging import configure_logging
from app.db.init_db import initialize_database
from app.db.redis import close_redis_client
from app.db.session import close_database_engine


@asynccontextmanager
async def lifespan(_: FastAPI):
    configure_logging(settings.log_level)
    await initialize_database()
    yield
    await close_redis_client()
    await close_database_engine()


app = FastAPI(
    title=settings.app_name,
    version=settings.project_version,
    debug=settings.debug,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["meta"])
async def root() -> dict[str, str]:
    return {
        "name": settings.app_name,
        "version": settings.project_version,
        "docs": "/docs",
    }


app.include_router(api_router, prefix=settings.api_v1_prefix)
