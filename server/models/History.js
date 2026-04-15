const { query, run } = require('../config/db');

const HistoryModel = {
  log({ userId, movieId, watchDurationPct }) {
    run(
      'INSERT INTO viewing_history (user_id, movie_id, watch_duration_pct) VALUES (?,?,?)',
      [userId, movieId, watchDurationPct]
    );
    return query(
      'SELECT * FROM viewing_history WHERE user_id = ? AND movie_id = ? ORDER BY watched_at DESC LIMIT 1',
      [userId, movieId]
    )[0];
  },

  getByUser(userId, limit = 50) {
    return query(`
      SELECT vh.*, m.title, m.poster_url, m.genres
      FROM viewing_history vh
      JOIN movies m ON m.id = vh.movie_id
      WHERE vh.user_id = ?
      ORDER BY vh.watched_at DESC
      LIMIT ?
    `, [userId, limit]);
  },

  getRawByUser(userId) {
    return query('SELECT movie_id, watch_duration_pct FROM viewing_history WHERE user_id = ?', [userId]);
  },
};

module.exports = HistoryModel;
