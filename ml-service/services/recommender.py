import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MultiLabelBinarizer
from typing import List, Dict

# ---------------------------------------------------------------------------
# Mock movie catalogue — replace with a DB fetch in production
# ---------------------------------------------------------------------------
MOVIES: List[Dict] = [
    {"id": 1,  "title": "Inception",        "genres": ["Sci-Fi", "Thriller"]},
    {"id": 2,  "title": "The Dark Knight",  "genres": ["Action", "Thriller"]},
    {"id": 3,  "title": "Interstellar",     "genres": ["Sci-Fi", "Drama"]},
    {"id": 4,  "title": "John Wick",        "genres": ["Action", "Thriller"]},
    {"id": 5,  "title": "Arrival",          "genres": ["Sci-Fi", "Drama"]},
    {"id": 6,  "title": "The Avengers",     "genres": ["Action", "Sci-Fi"]},
    {"id": 7,  "title": "Parasite",         "genres": ["Drama", "Thriller"]},
    {"id": 8,  "title": "Get Out",          "genres": ["Horror", "Thriller"]},
    {"id": 9,  "title": "La La Land",       "genres": ["Romance", "Drama"]},
    {"id": 10, "title": "Mad Max: Fury Road","genres": ["Action", "Sci-Fi"]},
]

_mlb = MultiLabelBinarizer()
_genre_matrix = _mlb.fit_transform([m["genres"] for m in MOVIES])
_movie_ids = [m["id"] for m in MOVIES]


def _idx(movie_id: int) -> int | None:
    return _movie_ids.index(movie_id) if movie_id in _movie_ids else None


# ---------------------------------------------------------------------------
# Content-Based Filtering — genre cosine similarity
# ---------------------------------------------------------------------------
def content_based(watched_ids: List[int], exclude_ids: set, top_n: int = 5) -> List[int]:
    indices = [i for mid in watched_ids if (i := _idx(mid)) is not None]
    if not indices:
        return []

    user_profile = _genre_matrix[indices].mean(axis=0).reshape(1, -1)
    scores = cosine_similarity(user_profile, _genre_matrix).flatten()

    for i in [_idx(mid) for mid in exclude_ids if _idx(mid) is not None]:
        scores[i] = -1.0

    top_indices = np.argsort(scores)[::-1][:top_n]
    return [_movie_ids[i] for i in top_indices if scores[i] > 0]


# ---------------------------------------------------------------------------
# Collaborative Filtering — user-based cosine similarity
# ---------------------------------------------------------------------------
def collaborative(user_id: int, ratings: List[Dict], exclude_ids: set, top_n: int = 5) -> List[int]:
    """
    Builds a small user-item matrix from the provided ratings.
    In production, query ALL users' ratings from the DB and pass them in.
    """
    n_movies = len(_movie_ids)

    # Simulated other-user rows (replace with real DB data)
    sim_matrix = np.array([
        [5, 3, 0, 1, 0, 4, 0, 0, 2, 0],
        [4, 0, 4, 1, 2, 0, 3, 0, 0, 5],
        [0, 3, 0, 5, 4, 0, 0, 4, 0, 3],
    ], dtype=float)

    # Current user row
    user_row = np.zeros(n_movies)
    for r in ratings:
        idx = _idx(r["movie_id"])
        if idx is not None:
            user_row[idx] = r["rating"]

    full_matrix = np.vstack([sim_matrix, user_row])
    user_idx = len(full_matrix) - 1

    sim_scores = cosine_similarity(full_matrix)[user_idx]
    sim_scores[user_idx] = 0  # exclude self

    weighted = sim_scores @ full_matrix
    ranked = [
        (_movie_ids[i], weighted[i])
        for i in range(n_movies)
        if _movie_ids[i] not in exclude_ids and weighted[i] > 0
    ]
    ranked.sort(key=lambda x: x[1], reverse=True)
    return [mid for mid, _ in ranked[:top_n]]


# ---------------------------------------------------------------------------
# Cold-Start — genre preference filter
# ---------------------------------------------------------------------------
def cold_start(preferred_genres: List[str], top_n: int = 10) -> List[int]:
    return [
        m["id"] for m in MOVIES
        if any(g in m["genres"] for g in preferred_genres)
    ][:top_n]


# ---------------------------------------------------------------------------
# Hybrid Blender
# ---------------------------------------------------------------------------
def hybrid_recommend(
    user_id: int,
    history: List[Dict],
    ratings: List[Dict],
    preferred_genres: List[str],
    top_n: int = 10,
) -> Dict:
    watched_ids = [h["movie_id"] for h in history]
    rated_ids   = {r["movie_id"] for r in ratings}
    exclude     = set(watched_ids) | rated_ids

    if not watched_ids and not ratings:
        return {"recommendations": cold_start(preferred_genres, top_n), "strategy": "cold_start"}

    cb   = content_based(watched_ids, exclude, top_n)
    collab = collaborative(user_id, ratings, exclude, top_n)

    # Merge preserving order, deduplicated
    blended = list(dict.fromkeys(cb + collab))[:top_n]
    strategy = "hybrid" if cb and collab else ("content_based" if cb else "collaborative")

    return {"recommendations": blended, "strategy": strategy}
