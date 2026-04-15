const router = require('express').Router();
const { getAnalytics } = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { fetchAllMovies } = require('../services/tmdbService');
const { run, query }     = require('../config/db');

router.get('/analytics', authenticate, requireAdmin, getAnalytics);

// POST /api/admin/sync-tmdb  — re-sync movies from TMDB on demand
router.post('/sync-tmdb', authenticate, requireAdmin, async (req, res, next) => {
  try {
    if (!process.env.TMDB_API_KEY)
      return res.status(500).json({ error: 'TMDB_API_KEY not configured' });

    const pages = parseInt(req.query.pages) || 2;
    const movies = await fetchAllMovies(pages);

    let inserted = 0, updated = 0;
    for (const m of movies) {
      const exists = query('SELECT id FROM movies WHERE tmdb_id = ?', [m.tmdb_id]).length;
      if (exists) {
        run(
          `UPDATE movies SET title=?,description=?,genres=?,cast=?,director=?,
           poster_url=?,backdrop_url=?,release_year=?,rating=?,category=?
           WHERE tmdb_id=?`,
          [m.title, m.description, m.genres, m.cast, m.director,
           m.poster_url, m.backdrop_url, m.release_year, m.rating, m.category, m.tmdb_id]
        );
        updated++;
      } else {
        run(
          `INSERT INTO movies (tmdb_id,title,description,genres,cast,director,
           poster_url,backdrop_url,release_year,rating,category)
           VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
          [m.tmdb_id, m.title, m.description, m.genres, m.cast, m.director,
           m.poster_url, m.backdrop_url, m.release_year, m.rating, m.category]
        );
        inserted++;
      }
    }

    res.json({ message: 'Sync complete', inserted, updated, total: movies.length });
  } catch (err) { next(err); }
});

module.exports = router;
