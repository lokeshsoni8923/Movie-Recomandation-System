from pydantic import BaseModel
from typing import List, Optional

class HistoryItem(BaseModel):
    movie_id: int
    watch_duration_pct: float = 0.0

class RatingItem(BaseModel):
    movie_id: int
    rating: float

class RecommendRequest(BaseModel):
    user_id: int
    history: List[HistoryItem] = []
    ratings: List[RatingItem] = []
    preferred_genres: List[str] = []

class RecommendResponse(BaseModel):
    recommendations: List[int]
    strategy: str
