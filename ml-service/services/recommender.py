import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MultiLabelBinarizer
from typing import List, Dict


def _build_matrix(movies: List[Dict]):
    mlb = MultiLabelBinarizer()
    genre_matrix = mlb.fit_transform([m["genres"] for m in movies])
    movie_ids = [m["id"] for m in movies]
    return genre_matrix, movie_ids, mlb


def _idx(movie_ids: List[int], movie_id: int):
    try:
        return movie_ids.index(movie_id)
    except ValueError:
        return None


# ---------------------------------------------------------------------------
# Content-Based: weighted by visit_count + rating
# ---------------------------------------------------------------------------
def content_based(
    history: List[Dict],
    ratings: List[Dict],
    movies: List[Dict],
    exclude_ids: set,
    top_n: int,
) -> List[int]:
    if not movies:
        return []

    genre_matrix, movie_ids, _ = _build_matrix(movies)

    # Build weighted user profile: visits + ratings both contribute
    profile = np.zeros(genre_matrix.shape[1], dtype=float)
    total_weight = 0.0

    for h in history:
        i = _idx(movie_ids, h["movie_id"])
        if i is None:
            continue
        weight = h.get("visit_count", 1) * (1 + h.get("watch_duration_pct", 0))
        profile += genre_matrix[i] * weight
        total_weight += weight

    for r in ratings:
        i = _idx(movie_ids, r["movie_id"])
        if i is None:
            continue
        weight = r["rating"] * 2  # ratings carry more signal
        profile += genre_matrix[i] * weight
        total_weight += weight

    if total_weight == 0:
        return []

    profile = (profile / total_weight).reshape(1, -1)
    scores = cosine_similarity(profile, genre_matrix).flatten()

    # Boost by movie's own tmdb rating (normalized to 0-1 range assuming max 10)
    for i, m in enumerate(movies):
        scores[i] *= (1 + m.get("rating", 0) / 10)

    for mid in exclude_ids:
        i = _idx(movie_ids, mid)
        if i is not None:
            scores[i] = -1.0

    top_indices = np.argsort(scores)[::-1][:top_n]
    return [movie_ids[i] for i in top_indices if scores[i] >= 0]


# ---------------------------------------------------------------------------
# Cold-Start: preferred genres first, then top-rated
# ---------------------------------------------------------------------------
def cold_start(
    preferred_genres: List[str],
    movies: List[Dict],
    exclude_ids: set,
    top_n: int,
) -> List[int]:
    available = [m for m in movies if m["id"] not in exclude_ids]

    if preferred_genres:
        genre_set = set(preferred_genres)
        preferred = [m for m in available if genre_set & set(m["genres"])]
        others    = [m for m in available if not (genre_set & set(m["genres"]))]
        # sort each group by rating desc
        preferred.sort(key=lambda m: m.get("rating", 0), reverse=True)
        others.sort(key=lambda m: m.get("rating", 0), reverse=True)
        ordered = preferred + others
    else:
        ordered = sorted(available, key=lambda m: m.get("rating", 0), reverse=True)

    return [m["id"] for m in ordered[:top_n]]


# ---------------------------------------------------------------------------
# Hybrid Blender
# ---------------------------------------------------------------------------
def hybrid_recommend(
    user_id: int,
    history: List[Dict],
    ratings: List[Dict],
    preferred_genres: List[str],
    movies: List[Dict],
    top_n: int = 40,
) -> Dict:
    watched_ids = {h["movie_id"] for h in history}
    rated_ids   = {r["movie_id"] for r in ratings}
    exclude     = watched_ids | rated_ids

    # No activity → cold start (preferred genres first, then top-rated)
    if not history and not ratings:
        return {
            "recommendations": cold_start(preferred_genres, movies, exclude, top_n),
            "strategy": "cold_start",
        }

    cb = content_based(history, ratings, movies, exclude, top_n)

    # If content-based gave enough results, still prepend any preferred-genre
    # movies that aren't already in cb (so user's taste is always visible first)
    if preferred_genres and cb:
        genre_set = set(preferred_genres)
        movie_map = {m["id"]: m for m in movies}
        preferred_ids = [
            mid for mid in cb
            if genre_set & set(movie_map.get(mid, {}).get("genres", []))
        ]
        rest = [mid for mid in cb if mid not in set(preferred_ids)]
        blended = list(dict.fromkeys(preferred_ids + rest))[:top_n]
    else:
        blended = cb[:top_n]

    # Pad with cold-start picks — only exclude already-in-blended, allow watched movies back in
    if len(blended) < top_n:
        pad = cold_start(preferred_genres, movies, set(blended), top_n - len(blended))
        blended = list(dict.fromkeys(blended + pad))

    strategy = "hybrid" if cb else "genre_based"
    return {"recommendations": blended, "strategy": strategy}
