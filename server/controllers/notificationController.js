const NotificationModel = require('../models/Notification');

const getNotifications = (req, res, next) => {
  try {
    const notifs = NotificationModel.getByUser(req.user.id);
    const unread = NotificationModel.getUnreadCount(req.user.id);
    res.json({ notifications: notifs, unread });
  } catch (err) { next(err); }
};

const markAllRead = (req, res, next) => {
  try {
    NotificationModel.markAllRead(req.user.id);
    res.json({ success: true });
  } catch (err) { next(err); }
};

const markRead = (req, res, next) => {
  try {
    NotificationModel.markRead(parseInt(req.params.id), req.user.id);
    res.json({ success: true });
  } catch (err) { next(err); }
};

const deleteNotification = (req, res, next) => {
  try {
    NotificationModel.delete(parseInt(req.params.id), req.user.id);
    res.json({ success: true });
  } catch (err) { next(err); }
};

module.exports = { getNotifications, markAllRead, markRead, deleteNotification };
