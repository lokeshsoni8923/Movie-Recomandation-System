const { query } = require('../config/db');

const parse = (row) => row ? {
  ...row,
  genres:  JSON.parse(row.genres || '[]'),
  cast:    JSON.parse(row.cast   || '[]'),
  tmdb_id: row.tmdb_id || null,
  type:    row.type || 'movie',
} : null;

// TV genre-based virtual categories
const TV_GENRE_CATEGORIES = {
  tv_drama:  'Drama',
  tv_comedy: 'Comedy',
  tv_scifi:  'Sci-Fi',
};

const MovieModel = {
  findAll({ category, type, limit = 20, offset = 0 }) {
    const conditions = [];
    const params = [];

    // Handle virtual TV genre categories
    const tvGenre = TV_GENRE_CATEGORIES[category];
    if (tvGenre) {
      conditions.push("type = 'tv'");
      conditions.push('genres LIKE ?');
      params.push(`%${tvGenre}%`);
    } else {
      if (category) { conditions.push('category = ?'); params.push(category); }
      if (type)     { conditions.push('type = ?');     params.push(type); }
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = query(
      `SELECT * FROM movies ${where} ORDER BY rating DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    return rows.map(parse);
  },

  findById(id) {
    return parse(query('SELECT * FROM movies WHERE id = ?', [id])[0]);
  },

  findByIds(ids) {
    if (!ids.length) return [];
    const placeholders = ids.map(() => '?').join(',');
    const rows = query(`SELECT * FROM movies WHERE id IN (${placeholders})`, ids);
    return ids.map(id => rows.find(m => m.id === id)).filter(Boolean).map(parse);
  },

  search(q, type) {
    const rows = type
      ? query('SELECT * FROM movies WHERE title LIKE ? AND type = ? LIMIT 40', [`%${q}%`, type])
      : query('SELECT * FROM movies WHERE title LIKE ? LIMIT 40', [`%${q}%`]);
    return rows.map(parse);
  },

  getCategories() {
    return query('SELECT DISTINCT category FROM movies WHERE category IS NOT NULL')
      .map(r => r.category);
  },
};

module.exports = MovieModel;
