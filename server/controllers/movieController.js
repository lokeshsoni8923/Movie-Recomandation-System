const MovieModel = require('../models/Movie');
const https = require('https');

const getMovies = (req, res, next) => {
  try {
    const { category, type, limit, offset } = req.query;
    const movies = MovieModel.findAll({
      category,
      type,
      limit:  Math.min(parseInt(limit)  || 20, 100),
      offset: parseInt(offset) || 0,
    });
    res.json(movies);
  } catch (err) { next(err); }
};

const getMovieById = (req, res, next) => {
  try {
    const movie = MovieModel.findById(req.params.id);
    if (!movie) return res.status(404).json({ error: 'Movie not found' });
    res.json(movie);
  } catch (err) { next(err); }
};

const searchMovies = (req, res, next) => {
  try {
    const { q, type } = req.query;
    if (!q) return res.status(400).json({ error: 'Query parameter "q" is required' });
    res.json(MovieModel.search(q, type));
  } catch (err) { next(err); }
};

const getCategories = (req, res, next) => {
  try {
    res.json(MovieModel.getCategories());
  } catch (err) { next(err); }
};

// In-memory trailer cache: { movieId -> youtube_key | false }  
const trailerCache = {};

const fetchYoutubeKey = (tmdbId, type = 'movie') =>
  new Promise((resolve, reject) => {
    const endpoint = type === 'tv' ? 'tv' : 'movie';
    const url = `https://api.themoviedb.org/3/${endpoint}/${tmdbId}/videos?api_key=${process.env.TMDB_API_KEY}&language=en-US`;
    https.get(url, (tmdbRes) => {
      let data = '';
      tmdbRes.on('data', (chunk) => (data += chunk));
      tmdbRes.on('end', () => {
        try {
          const { results = [] } = JSON.parse(data);
          const trailer = results.find((v) => v.site === 'YouTube' && v.type === 'Trailer')
            || results.find((v) => v.site === 'YouTube');
          resolve(trailer?.key || null);
        } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });

const getTrailer = async (req, res, next) => {
  try {
    const movie = MovieModel.findById(req.params.id);
    if (!movie?.tmdb_id)
      return res.status(404).json({ error: 'No trailer available' });

    if (trailerCache[movie.id] !== undefined) {
      if (!trailerCache[movie.id])
        return res.status(404).json({ error: 'No trailer available' });
      return res.json({ youtube_key: trailerCache[movie.id] });
    }

    const key = await fetchYoutubeKey(movie.tmdb_id, movie.type);
    trailerCache[movie.id] = key || false;
    if (!key) return res.status(404).json({ error: 'No trailer available' });
    res.json({ youtube_key: key });
  } catch (err) { next(err); }
};

// Pre-warm trailer cache for top N movies in background
const prewarmTrailerCache = async () => {
  try {
    const movies = MovieModel.findAll({ limit: 60, offset: 0 });
    for (const m of movies) {
      if (!m.tmdb_id || trailerCache[m.id] !== undefined) continue;
      try {
        const key = await fetchYoutubeKey(m.tmdb_id);
        trailerCache[m.id] = key || false;
      } catch { trailerCache[m.id] = false; }
      await new Promise((r) => setTimeout(r, 260));
    }
    console.log('[Trailer] Pre-warm complete for top 60 movies');
  } catch (e) {
    console.error('[Trailer] Pre-warm error:', e.message);
  }
};

// In-memory details cache
const detailsCache = {};

const fetchTmdbDetails = (tmdbId, type) =>
  new Promise((resolve, reject) => {
    const endpoint = type === 'tv' ? 'tv' : 'movie';
    const url = `https://api.themoviedb.org/3/${endpoint}/${tmdbId}?api_key=${process.env.TMDB_API_KEY}&language=en-US&append_to_response=credits,videos`;
    https.get(url, (res) => {
      let data = '';
      res.on('data', c => (data += c));
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch (e) { reject(e); }
      });
    }).on('error', reject);
  });

const getDetails = async (req, res, next) => {
  try {
    const movie = MovieModel.findById(req.params.id);
    if (!movie?.tmdb_id) return res.status(404).json({ error: 'Not found' });

    if (detailsCache[movie.id]) return res.json(detailsCache[movie.id]);

    const raw = await fetchTmdbDetails(movie.tmdb_id, movie.type);

    let result;
    if (movie.type === 'tv') {
      result = {
        type: 'tv',
        number_of_seasons:  raw.number_of_seasons  || 0,
        number_of_episodes: raw.number_of_episodes || 0,
        status:             raw.status             || '',
        networks:           (raw.networks || []).map(n => n.name),
        creators:           (raw.created_by || []).map(c => c.name),
        seasons: (raw.seasons || []).filter(s => s.season_number > 0).map(s => ({
          season_number:  s.season_number,
          name:           s.name,
          episode_count:  s.episode_count,
          air_date:       s.air_date,
          poster_url:     s.poster_path ? `https://image.tmdb.org/t/p/w300${s.poster_path}` : null,
          overview:       s.overview || '',
        })),
        cast: (raw.credits?.cast || []).slice(0, 10).map(c => ({ name: c.name, character: c.character, photo: c.profile_path ? `https://image.tmdb.org/t/p/w185${c.profile_path}` : null })),
        runtime: raw.episode_run_time?.[0] || null,
      };
    } else {
      result = {
        type: 'movie',
        runtime:    raw.runtime    || null,
        budget:     raw.budget     || null,
        revenue:    raw.revenue    || null,
        tagline:    raw.tagline    || '',
        status:     raw.status     || '',
        cast: (raw.credits?.cast || []).slice(0, 10).map(c => ({ name: c.name, character: c.character, photo: c.profile_path ? `https://image.tmdb.org/t/p/w185${c.profile_path}` : null })),
        crew: {
          director:    raw.credits?.crew?.find(c => c.job === 'Director')?.name    || '',
          screenplay:  raw.credits?.crew?.find(c => c.job === 'Screenplay')?.name  || '',
          producer:    raw.credits?.crew?.find(c => c.job === 'Producer')?.name    || '',
        },
      };
    }

    detailsCache[movie.id] = result;
    res.json(result);
  } catch (err) { next(err); }
};

module.exports = { getMovies, getMovieById, searchMovies, getCategories, getTrailer, prewarmTrailerCache, getDetails };
