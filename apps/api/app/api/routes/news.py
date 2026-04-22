from fastapi import APIRouter

from app.schemas.news import NewsLatestResponse
from app.services.news_service import NewsService

router = APIRouter(prefix="/news", tags=["news"])


@router.get("/latest", response_model=NewsLatestResponse, summary="Latest market news")
async def get_latest_news() -> NewsLatestResponse:
    return NewsService().get_latest_news()
