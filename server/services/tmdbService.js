const https = require('https');

const TMDB_BASE = 'https://api.themoviedb.org/3';
const IMG_BASE  = 'https://image.tmdb.org/t/p';
const API_KEY   = () => process.env.TMDB_API_KEY;

const MOVIE_GENRE_MAP = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
  80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
  14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
  9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Movie',
  53: 'Thriller', 10752: 'War', 37: 'Western',
};

const TV_GENRE_MAP = {
  10759: 'Action', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
  99: 'Documentary', 18: 'Drama', 10751: 'Family', 10762: 'Kids',
  9648: 'Mystery', 10763: 'News', 10764: 'Reality', 10765: 'Sci-Fi',
  10766: 'Soap', 10767: 'Talk', 10768: 'War', 37: 'Western',
};

const MOVIE_CATEGORY_MAP = {
  popular:     'trending',
  top_rated:   'top_rated',
  now_playing: 'now_playing',
  upcoming:    'upcoming',
};

const TV_CATEGORY_MAP = {
  popular:      'tv_popular',
  top_rated:    'tv_top_rated',
  on_the_air:   'tv_on_air',
  airing_today: 'tv_airing_today',
};

const get = (url, retries = 3) =>
  new Promise((resolve, reject) => {
    const attempt = (n) => {
      https.get(url, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try { resolve(JSON.parse(data)); }
          catch (e) { reject(e); }
        });
      }).on('error', (err) => {
        if (n > 0) setTimeout(() => attempt(n - 1), 1000);
        else reject(err);
      });
    };
    attempt(retries);
  });

const fetchMovieCredits = async (movieId) => {
  const data = await get(`${TMDB_BASE}/movie/${movieId}/credits?api_key=${API_KEY()}`);
  const director = data.crew?.find((c) => c.job === 'Director')?.name || '';
  const cast = (data.cast || []).slice(0, 5).map((c) => c.name);
  return { director, cast };
};

const fetchTvCredits = async (tvId) => {
  const data = await get(`${TMDB_BASE}/tv/${tvId}/credits?api_key=${API_KEY()}`);
  // TV shows have creators instead of directors
  const director = data.crew?.find((c) => c.job === 'Executive Producer' || c.department === 'Writing')?.name || '';
  const cast = (data.cast || []).slice(0, 5).map((c) => c.name);
  return { director, cast };
};

const fetchPage = async (type, listType, page = 1) => {
  const data = await get(
    `${TMDB_BASE}/${type}/${listType}?api_key=${API_KEY()}&language=en-US&page=${page}`
  );
  return data.results || [];
};

const mapMovie = (m, category, director, cast) => ({
  tmdb_id:      m.id,
  title:        m.title,
  description:  m.overview || '',
  genres:       JSON.stringify((m.genre_ids || []).map((id) => MOVIE_GENRE_MAP[id]).filter(Boolean)),
  cast:         JSON.stringify(cast),
  director,
  poster_url:   m.poster_path   ? `${IMG_BASE}/w500${m.poster_path}`       : '',
  backdrop_url: m.backdrop_path ? `${IMG_BASE}/original${m.backdrop_path}` : '',
  release_year: m.release_date  ? parseInt(m.release_date.split('-')[0])   : null,
  rating:       m.vote_average  ? parseFloat(m.vote_average.toFixed(1))    : 0,
  category:     MOVIE_CATEGORY_MAP[category] || category,
  type:         'movie',
});

const mapTv = (s, category, director, cast) => ({
  tmdb_id:      s.id,
  title:        s.name,
  description:  s.overview || '',
  genres:       JSON.stringify((s.genre_ids || []).map((id) => TV_GENRE_MAP[id]).filter(Boolean)),
  cast:         JSON.stringify(cast),
  director,
  poster_url:   s.poster_path   ? `${IMG_BASE}/w500${s.poster_path}`       : '',
  backdrop_url: s.backdrop_path ? `${IMG_BASE}/original${s.backdrop_path}` : '',
  release_year: s.first_air_date ? parseInt(s.first_air_date.split('-')[0]) : null,
  rating:       s.vote_average  ? parseFloat(s.vote_average.toFixed(1))    : 0,
  category:     TV_CATEGORY_MAP[category] || category,
  type:         'tv',
});

// Fetch movies from TMDB
const fetchAllMovies = async (pagesPerCategory = 3) => {
  const results = [];
  const seen    = new Set();

  for (const listType of Object.keys(MOVIE_CATEGORY_MAP)) {
    for (let page = 1; page <= pagesPerCategory; page++) {
      const movies = await fetchPage('movie', listType, page);
      for (const m of movies) {
        if (seen.has(`movie_${m.id}`)) continue;
        seen.add(`movie_${m.id}`);
        try {
          const { director, cast } = await fetchMovieCredits(m.id);
          results.push(mapMovie(m, listType, director, cast));
        } catch {
          results.push(mapMovie(m, listType, '', []));
        }
        await new Promise((r) => setTimeout(r, 260));
      }
    }
  }
  return results;
};

// Fetch TV shows from TMDB
const fetchAllTvShows = async (pagesPerCategory = 3) => {
  const results = [];
  const seen    = new Set();

  for (const listType of Object.keys(TV_CATEGORY_MAP)) {
    for (let page = 1; page <= pagesPerCategory; page++) {
      const shows = await fetchPage('tv', listType, page);
      for (const s of shows) {
        if (seen.has(`tv_${s.id}`)) continue;
        seen.add(`tv_${s.id}`);
        try {
          const { director, cast } = await fetchTvCredits(s.id);
          results.push(mapTv(s, listType, director, cast));
        } catch {
          results.push(mapTv(s, listType, '', []));
        }
        await new Promise((r) => setTimeout(r, 260));
      }
    }
  }
  return results;
};

module.exports = { fetchAllMovies, fetchAllTvShows };
