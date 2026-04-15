const { query, run } = require('../config/db');
const MovieModel     = require('./Movie');

const WatchlistModel = {
  add(userId, movieId) {
    try {
      run('INSERT OR IGNORE INTO watchlist (user_id, movie_id) VALUES (?,?)', [userId, movieId]);
      return { added: true };
    } catch { return { added: false }; }
  },

  remove(userId, movieId) {
    run('DELETE FROM watchlist WHERE user_id = ? AND movie_id = ?', [userId, movieId]);
  },

  getByUser(userId) {
    const rows = query(
      'SELECT movie_id FROM watchlist WHERE user_id = ? ORDER BY added_at DESC',
      [userId]
    );
    const ids = rows.map(r => r.movie_id);
    return MovieModel.findByIds(ids);
  },

  isInWatchlist(userId, movieId) {
    const rows = query('SELECT 1 FROM watchlist WHERE user_id = ? AND movie_id = ?', [userId, movieId]);
    return rows.length > 0;
  },

  // Return all movie_ids in watchlist for a user (for bulk status check)
  getIds(userId) {
    return query('SELECT movie_id FROM watchlist WHERE user_id = ?', [userId])
      .map(r => r.movie_id);
  },
};

module.exports = WatchlistModel;
