from fastapi import APIRouter

from app.schemas.scanner import ScannerCandidatesResponse
from app.services.scanner_service import ScannerService

router = APIRouter(prefix="/scanner", tags=["scanner"])
scanner_service = ScannerService()


@router.get("/candidates", response_model=ScannerCandidatesResponse, summary="Scanner candidates")
async def get_scanner_candidates() -> ScannerCandidatesResponse:
    return scanner_service.get_scanner_candidates()
