from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db_session
from app.schemas.common import OperationStatusResponse
from app.schemas.watchlist import (
    WatchlistCreateRequest,
    WatchlistDetailResponse,
    WatchlistItemCreateRequest,
    WatchlistItemResponse,
    WatchlistItemUpdateRequest,
    WatchlistsResponse,
    WatchlistUpdateRequest,
)
from app.services.watchlist_service import WatchlistService

router = APIRouter(prefix="/watchlists", tags=["watchlists"])
DbSession = Annotated[AsyncSession, Depends(get_db_session)]


@router.get("", response_model=WatchlistsResponse, summary="List watchlists")
async def list_watchlists(session: DbSession) -> WatchlistsResponse:
    return await WatchlistService(session).list_watchlists()


@router.post("", response_model=WatchlistDetailResponse, summary="Create watchlist")
async def create_watchlist(
    payload: WatchlistCreateRequest,
    session: DbSession,
) -> WatchlistDetailResponse:
    return await WatchlistService(session).create_watchlist(payload)


@router.get("/{watchlist_id}", response_model=WatchlistDetailResponse, summary="Get watchlist")
async def get_watchlist(
    watchlist_id: str,
    session: DbSession,
) -> WatchlistDetailResponse:
    return await WatchlistService(session).get_watchlist(watchlist_id)


@router.patch("/{watchlist_id}", response_model=WatchlistDetailResponse, summary="Rename watchlist")
async def update_watchlist(
    watchlist_id: str,
    payload: WatchlistUpdateRequest,
    session: DbSession,
) -> WatchlistDetailResponse:
    return await WatchlistService(session).update_watchlist(watchlist_id, payload)


@router.delete(
    "/{watchlist_id}",
    response_model=OperationStatusResponse,
    summary="Delete watchlist",
)
async def delete_watchlist(
    watchlist_id: str,
    session: DbSession,
) -> OperationStatusResponse:
    return await WatchlistService(session).delete_watchlist(watchlist_id)


@router.post(
    "/{watchlist_id}/items",
    response_model=WatchlistDetailResponse,
    summary="Add symbol to watchlist",
)
async def add_watchlist_item(
    watchlist_id: str,
    payload: WatchlistItemCreateRequest,
    session: DbSession,
) -> WatchlistDetailResponse:
    return await WatchlistService(session).add_item(watchlist_id, payload)


@router.patch(
    "/{watchlist_id}/items/{item_id}",
    response_model=WatchlistItemResponse,
    summary="Update watchlist item",
)
async def update_watchlist_item(
    watchlist_id: str,
    item_id: str,
    payload: WatchlistItemUpdateRequest,
    session: DbSession,
) -> WatchlistItemResponse:
    return await WatchlistService(session).update_item(watchlist_id, item_id, payload)


@router.delete(
    "/{watchlist_id}/items/{item_id}",
    response_model=OperationStatusResponse,
    summary="Remove watchlist item",
)
async def delete_watchlist_item(
    watchlist_id: str,
    item_id: str,
    session: DbSession,
) -> OperationStatusResponse:
    return await WatchlistService(session).delete_item(watchlist_id, item_id)
