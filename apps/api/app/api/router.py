from fastapi import APIRouter

from app.api.routes.health import router as health_router
from app.api.routes.market import router as market_router
from app.api.routes.news import router as news_router
from app.api.routes.opportunities import router as opportunities_router
from app.api.routes.paper import router as paper_router
from app.api.routes.realtime import router as realtime_router
from app.api.routes.scanner import router as scanner_router
from app.api.routes.watchlists import router as watchlists_router

api_router = APIRouter()
api_router.include_router(health_router)
api_router.include_router(market_router)
api_router.include_router(news_router)
api_router.include_router(paper_router)
api_router.include_router(opportunities_router)
api_router.include_router(realtime_router)
api_router.include_router(scanner_router)
api_router.include_router(watchlists_router)
