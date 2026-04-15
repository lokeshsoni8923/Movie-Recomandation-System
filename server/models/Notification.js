const { query, run } = require('../config/db');

const NotificationModel = {
  create(userId, type, title, message) {
    run(
      'INSERT INTO notifications (user_id, type, title, message) VALUES (?,?,?,?)',
      [userId, type, title, message]
    );
  },

  getByUser(userId, limit = 20) {
    return query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
      [userId, limit]
    );
  },

  getUnreadCount(userId) {
    return query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0',
      [userId]
    )[0]?.count || 0;
  },

  markAllRead(userId) {
    run('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [userId]);
  },

  markRead(id, userId) {
    run('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [id, userId]);
  },

  delete(id, userId) {
    run('DELETE FROM notifications WHERE id = ? AND user_id = ?', [id, userId]);
  },
};

module.exports = NotificationModel;
