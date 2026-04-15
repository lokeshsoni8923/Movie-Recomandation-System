const axios = require('axios');
const HistoryModel = require('../models/History');
const RatingModel  = require('../models/Rating');
const UserModel    = require('../models/User');
const MovieModel   = require('../models/Movie');

// Aggregate history: count visits per movie, keep latest watch_duration_pct
const aggregateHistory = (rawHistory) => {
  const map = {};
  for (const h of rawHistory) {
    if (!map[h.movie_id]) {
      map[h.movie_id] = { movie_id: h.movie_id, watch_duration_pct: h.watch_duration_pct, visit_count: 0 };
    }
    map[h.movie_id].visit_count += 1;
    map[h.movie_id].watch_duration_pct = Math.max(map[h.movie_id].watch_duration_pct, h.watch_duration_pct);
  }
  return Object.values(map);
};

// Genre-based fallback: preferred genres first, then top-rated
const genreFallback = (preferredGenres, allMovies, limit = 42) => {
  if (!preferredGenres || preferredGenres.length === 0) {
    return allMovies.slice(0, limit);
  }
  const genreSet = new Set(preferredGenres);
  const preferred = allMovies
    .filter(m => m.genres && m.genres.some(g => genreSet.has(g)))
    .sort((a, b) => (b.rating || 0) - (a.rating || 0));
  const others = allMovies
    .filter(m => !m.genres || !m.genres.some(g => genreSet.has(g)))
    .sort((a, b) => (b.rating || 0) - (a.rating || 0));
  return [...preferred, ...others].slice(0, limit);
};

const getRecommendations = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const rawHistory = HistoryModel.getRawByUser(userId);
    const history    = aggregateHistory(rawHistory);
    const ratings    = RatingModel.getRawByUser(userId);
    const user       = UserModel.findById(userId);
    const preferredGenres = user?.preferred_genres || [];
    const allMovies  = MovieModel.findAll({ limit: 500 });

    // Helper: guarantee 40 movies by padding with genre fallback
    const guarantee42 = (movies) => {
      if (movies.length >= 42) return movies.slice(0, 42);
      const existing = new Set(movies.map(m => m.id));
      const pad = genreFallback(preferredGenres, allMovies, 42)
        .filter(m => !existing.has(m.id));
      return [...movies, ...pad].slice(0, 42);
    };

    // No activity → genre fallback
    if (!history.length && !ratings.length) {
      return res.json({
        movies: genreFallback(preferredGenres, allMovies, 42),
        strategy: preferredGenres.length ? 'genre_based' : 'trending',
      });
    }

    // Try ML service
    try {
      const moviesPayload = allMovies.map(m => ({ id: m.id, genres: m.genres || [], rating: m.rating || 0 }));
      const payload = { user_id: userId, history, ratings, preferred_genres: preferredGenres, movies: moviesPayload };
      const { data } = await axios.post(`${process.env.ML_SERVICE_URL}/recommend`, payload, { timeout: 10000 });

      let movies = MovieModel.findByIds(data.recommendations || []);

      // Sort: preferred genres first
      if (preferredGenres.length) {
        const genreSet = new Set(preferredGenres);
        const preferred = movies.filter(m => m.genres && m.genres.some(g => genreSet.has(g)));
        const others    = movies.filter(m => !m.genres || !m.genres.some(g => genreSet.has(g)));
        movies = [...preferred, ...others];
      }

      return res.json({ movies: guarantee42(movies), strategy: data.strategy });
    } catch (mlErr) {
      // ML down — use genre fallback
      return res.json({ movies: genreFallback(preferredGenres, allMovies, 42), strategy: 'genre_based_fallback' });
    }
  } catch (err) {
    next(err);
  }
};

module.exports = { getRecommendations };
