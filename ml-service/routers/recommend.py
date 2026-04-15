from fastapi import APIRouter, HTTPException
from utils.schemas import RecommendRequest, RecommendResponse
from services.recommender import hybrid_recommend

router = APIRouter(prefix="/recommend", tags=["Recommendations"])

@router.post("", response_model=RecommendResponse)
def recommend(payload: RecommendRequest):
    try:
        result = hybrid_recommend(
            user_id=payload.user_id,
            history=[h.model_dump() for h in payload.history],
            ratings=[r.model_dump() for r in payload.ratings],
            preferred_genres=payload.preferred_genres,
            movies=[m.model_dump() for m in payload.movies],
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
