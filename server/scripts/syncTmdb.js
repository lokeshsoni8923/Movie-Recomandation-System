/**
 * Usage:
 *   cd server
 *   node scripts/syncTmdb.js
 *
 * Set TMDB_API_KEY in server/.env before running.
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const { testConnection, run, query } = require('../config/db');
const { fetchAllMovies, fetchAllTvShows } = require('../services/tmdbService');

// Add tmdb_id column if it doesn't exist yet
const migrate = () => {
  try {
    run('ALTER TABLE movies ADD COLUMN tmdb_id INTEGER');
    run('CREATE UNIQUE INDEX IF NOT EXISTS idx_movies_tmdb_id ON movies(tmdb_id)');
    console.log('[migrate] Added tmdb_id column');
  } catch {
    // Column already exists — fine
  }
};

const upsertMovie = (m) => {
  const existing = query('SELECT id FROM movies WHERE tmdb_id = ? AND type = ?', [m.tmdb_id, m.type || 'movie']);
  if (existing.length) {
    run(
      `UPDATE movies SET title=?,description=?,genres=?,cast=?,director=?,
       poster_url=?,backdrop_url=?,release_year=?,rating=?,category=?,type=?
       WHERE tmdb_id=? AND type=?`,
      [m.title, m.description, m.genres, m.cast, m.director,
       m.poster_url, m.backdrop_url, m.release_year, m.rating, m.category, m.type || 'movie',
       m.tmdb_id, m.type || 'movie']
    );
  } else {
    run(
      `INSERT INTO movies (tmdb_id,title,description,genres,cast,director,
       poster_url,backdrop_url,release_year,rating,category,type)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      [m.tmdb_id, m.title, m.description, m.genres, m.cast, m.director,
       m.poster_url, m.backdrop_url, m.release_year, m.rating, m.category, m.type || 'movie']
    );
  }
};

(async () => {
  if (!process.env.TMDB_API_KEY) {
    console.error('❌  TMDB_API_KEY is not set in server/.env');
    process.exit(1);
  }

  await testConnection();
  migrate();

  console.log('⏳  Fetching movies from TMDB...');
  const movies = await fetchAllMovies(3);
  let inserted = 0, updated = 0;
  for (const m of movies) {
    const before = query('SELECT id FROM movies WHERE tmdb_id = ? AND type = ?', [m.tmdb_id, 'movie']).length;
    upsertMovie(m);
    before ? updated++ : inserted++;
  }
  console.log(`✅  Movies — ${inserted} inserted, ${updated} updated`);

  console.log('⏳  Fetching TV shows from TMDB...');
  const shows = await fetchAllTvShows(3);
  let tvInserted = 0, tvUpdated = 0;
  for (const s of shows) {
    const before = query('SELECT id FROM movies WHERE tmdb_id = ? AND type = ?', [s.tmdb_id, 'tv']).length;
    upsertMovie(s);
    before ? tvUpdated++ : tvInserted++;
  }
  console.log(`✅  TV Shows — ${tvInserted} inserted, ${tvUpdated} updated`);
  console.log(`🎬  Total synced: ${movies.length + shows.length}`);
  process.exit(0);
})();
