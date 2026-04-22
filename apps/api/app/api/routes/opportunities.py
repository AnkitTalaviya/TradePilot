from fastapi import APIRouter

from app.schemas.opportunities import TopOpportunitiesResponse
from app.services.opportunity_service import OpportunityService

router = APIRouter(prefix="/opportunities", tags=["opportunities"])
opportunity_service = OpportunityService()


@router.get("/top", response_model=TopOpportunitiesResponse, summary="Top opportunities")
async def get_top_opportunities() -> TopOpportunitiesResponse:
    return opportunity_service.get_top_opportunities()
