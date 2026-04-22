from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db_session
from app.schemas.opportunities import TopOpportunitiesResponse
from app.schemas.opportunity_actions import (
    OpportunityActionCreateRequest,
    OpportunityActionItem,
    OpportunityActionsResponse,
    OpportunityActionUpdateRequest,
)
from app.services.opportunity_action_service import OpportunityActionService
from app.services.opportunity_service import OpportunityService

router = APIRouter(prefix="/opportunities", tags=["opportunities"])
opportunity_service = OpportunityService()
DbSession = Annotated[AsyncSession, Depends(get_db_session)]


@router.get("/top", response_model=TopOpportunitiesResponse, summary="Top opportunities")
async def get_top_opportunities() -> TopOpportunitiesResponse:
    return opportunity_service.get_top_opportunities()


@router.get("/saved", response_model=OpportunityActionsResponse, summary="Saved opportunities")
async def get_saved_opportunities(
    session: DbSession,
) -> OpportunityActionsResponse:
    return await OpportunityActionService(session).list_saved()


@router.get(
    "/dismissed",
    response_model=OpportunityActionsResponse,
    summary="Dismissed opportunities",
)
async def get_dismissed_opportunities(
    session: DbSession,
) -> OpportunityActionsResponse:
    return await OpportunityActionService(session).list_dismissed()


@router.post("/{symbol}/save", response_model=OpportunityActionItem, summary="Save opportunity")
async def save_opportunity(
    symbol: str,
    payload: OpportunityActionCreateRequest,
    session: DbSession,
) -> OpportunityActionItem:
    return await OpportunityActionService(session).save_opportunity(symbol, payload)


@router.post(
    "/{symbol}/dismiss",
    response_model=OpportunityActionItem,
    summary="Dismiss opportunity",
)
async def dismiss_opportunity(
    symbol: str,
    payload: OpportunityActionCreateRequest,
    session: DbSession,
) -> OpportunityActionItem:
    return await OpportunityActionService(session).dismiss_opportunity(symbol, payload)


@router.patch(
    "/saved/{opportunity_id}",
    response_model=OpportunityActionItem,
    summary="Update saved opportunity note",
)
async def update_saved_opportunity(
    opportunity_id: str,
    payload: OpportunityActionUpdateRequest,
    session: DbSession,
) -> OpportunityActionItem:
    return await OpportunityActionService(session).update_saved(opportunity_id, payload)


@router.patch(
    "/dismissed/{opportunity_id}",
    response_model=OpportunityActionItem,
    summary="Update dismissed opportunity note",
)
async def update_dismissed_opportunity(
    opportunity_id: str,
    payload: OpportunityActionUpdateRequest,
    session: DbSession,
) -> OpportunityActionItem:
    return await OpportunityActionService(session).update_dismissed(opportunity_id, payload)
