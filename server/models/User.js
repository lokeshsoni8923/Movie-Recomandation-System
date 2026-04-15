const { query, run } = require('../config/db');

const parse = (row) => row ? {
  ...row,
  preferred_genres: JSON.parse(row.preferred_genres || '[]'),
  is_admin: Boolean(row.is_admin),
} : null;

const UserModel = {
  create({ email, passwordHash, username, preferredGenres = [] }) {
    run(
      'INSERT INTO users (email, password_hash, username, preferred_genres) VALUES (?,?,?,?)',
      [email, passwordHash, username, JSON.stringify(preferredGenres)]
    );
    return this.findByEmail(email);
  },

  findByEmail(email) {
    return parse(query('SELECT * FROM users WHERE email = ?', [email])[0]);
  },

  findById(id) {
    return parse(query(
      'SELECT id, email, username, phone, avatar_color, avatar_url, preferred_genres, is_admin, created_at FROM users WHERE id = ?',
      [id]
    )[0]);
  },

  updatePassword(email, passwordHash) {
    run('UPDATE users SET password_hash = ? WHERE email = ?', [passwordHash, email]);
  },

  updateGenres(userId, genres) {
    run('UPDATE users SET preferred_genres = ? WHERE id = ?', [JSON.stringify(genres), userId]);
    return { preferred_genres: genres };
  },

  updateProfile(userId, { username, phone, avatar_color, avatar_url }) {
    const fields = [];
    const vals = [];
    if (username !== undefined)   { fields.push('username = ?');    vals.push(username); }
    if (phone !== undefined)      { fields.push('phone = ?');       vals.push(phone); }
    if (avatar_color !== undefined) { fields.push('avatar_color = ?'); vals.push(avatar_color); }
    if (avatar_url !== undefined) { fields.push('avatar_url = ?');  vals.push(avatar_url); }
    if (!fields.length) return this.findById(userId);
    vals.push(userId);
    run(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, vals);
    return this.findById(userId);
  },

  getSessions(userId) {
    return query(
      'SELECT id, ip, user_agent, created_at, last_active FROM sessions WHERE user_id = ? ORDER BY last_active DESC LIMIT 10',
      [userId]
    );
  },

  createSession(userId, ip, userAgent) {
    run(
      'INSERT INTO sessions (user_id, ip, user_agent) VALUES (?,?,?)',
      [userId, ip || 'Unknown', userAgent || 'Unknown']
    );
  },

  deleteUserSessions(userId) {
    run('DELETE FROM sessions WHERE user_id = ?', [userId]);
  },
};

module.exports = UserModel;
