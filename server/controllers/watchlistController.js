const WatchlistModel     = require('../models/Watchlist');
const NotificationModel  = require('../models/Notification');
const MovieModel         = require('../models/Movie');

const getWatchlist = (req, res, next) => {
  try {
    const movies = WatchlistModel.getByUser(req.user.id);
    res.json(movies);
  } catch (err) { next(err); }
};

const addToWatchlist = (req, res, next) => {
  try {
    const { movieId } = req.body;
    if (!movieId) return res.status(400).json({ error: 'movieId required' });
    WatchlistModel.add(req.user.id, movieId);
    // Trigger notification
    const movie = MovieModel.findById(movieId);
    if (movie) {
      NotificationModel.create(
        req.user.id, 'watchlist',
        'Added to Watchlist',
        `"${movie.title}" has been saved to your watchlist.`
      );
    }
    res.json({ success: true });
  } catch (err) { next(err); }
};

const removeFromWatchlist = (req, res, next) => {
  try {
    WatchlistModel.remove(req.user.id, parseInt(req.params.movieId));
    res.json({ success: true });
  } catch (err) { next(err); }
};

const getStatus = (req, res, next) => {
  try {
    const inList = WatchlistModel.isInWatchlist(req.user.id, parseInt(req.params.movieId));
    res.json({ inWatchlist: inList });
  } catch (err) { next(err); }
};

module.exports = { getWatchlist, addToWatchlist, removeFromWatchlist, getStatus };
