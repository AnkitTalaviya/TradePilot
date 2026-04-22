from fastapi import APIRouter

from app.schemas.news import NewsLatestResponse
from app.services.news_service import NewsService

router = APIRouter(prefix="/news", tags=["news"])
news_service = NewsService()


@router.get("/latest", response_model=NewsLatestResponse, summary="Latest market news")
async def get_latest_news() -> NewsLatestResponse:
    return news_service.get_latest_news()
