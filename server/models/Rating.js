const { query, run } = require('../config/db');

const RatingModel = {
  upsert({ userId, movieId, rating }) {
    run(
      `INSERT INTO ratings (user_id, movie_id, rating) VALUES (?,?,?)
       ON CONFLICT(user_id, movie_id) DO UPDATE SET rating=excluded.rating, rated_at=datetime('now')`,
      [userId, movieId, rating]
    );
    return query('SELECT * FROM ratings WHERE user_id = ? AND movie_id = ?', [userId, movieId])[0];
  },

  getByUser(userId) {
    return query(`
      SELECT r.*, m.title, m.poster_url
      FROM ratings r JOIN movies m ON m.id = r.movie_id
      WHERE r.user_id = ? ORDER BY r.rated_at DESC
    `, [userId]);
  },

  getRawByUser(userId) {
    return query('SELECT movie_id, rating FROM ratings WHERE user_id = ?', [userId]);
  },

  getMovieAverage(movieId) {
    return query(
      'SELECT ROUND(AVG(rating),1) AS avg_rating, COUNT(*) AS total FROM ratings WHERE movie_id = ?',
      [movieId]
    )[0];
  },
};

module.exports = RatingModel;
