from fastapi import APIRouter, HTTPException
from services.analytics import get_all_charts

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("")
def analytics():
    try:
        return get_all_charts()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
