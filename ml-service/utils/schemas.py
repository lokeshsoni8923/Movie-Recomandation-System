from pydantic import BaseModel
from typing import List

class HistoryItem(BaseModel):
    movie_id: int
    watch_duration_pct: float = 0.0
    visit_count: int = 1

class RatingItem(BaseModel):
    movie_id: int
    rating: float

class MovieItem(BaseModel):
    id: int
    genres: List[str] = []
    rating: float = 0.0

class RecommendRequest(BaseModel):
    user_id: int
    history: List[HistoryItem] = []
    ratings: List[RatingItem] = []
    preferred_genres: List[str] = []
    movies: List[MovieItem] = []

class RecommendResponse(BaseModel):
    recommendations: List[int]
    strategy: str
