const RatingModel       = require('../models/Rating');
const NotificationModel = require('../models/Notification');
const MovieModel        = require('../models/Movie');

const STAR_LABELS = { 1: '⭐', 2: '⭐⭐', 3: '⭐⭐⭐', 4: '⭐⭐⭐⭐', 5: '⭐⭐⭐⭐⭐' };

const upsertRating = (req, res, next) => {
  try {
    const { movieId, rating } = req.body;
    const result = RatingModel.upsert({ userId: req.user.id, movieId, rating });
    // Trigger notification
    const movie = MovieModel.findById(movieId);
    if (movie) {
      NotificationModel.create(
        req.user.id, 'rating',
        'Rating Saved',
        `You rated "${movie.title}" ${STAR_LABELS[rating] || rating + '/5'}.`
      );
    }
    res.json(result);
  } catch (err) { next(err); }
};

const getUserRatings = (req, res, next) => {
  try {
    res.json(RatingModel.getByUser(req.user.id));
  } catch (err) { next(err); }
};

const getMovieRating = (req, res, next) => {
  try {
    res.json(RatingModel.getMovieAverage(req.params.id));
  } catch (err) { next(err); }
};

module.exports = { upsertRating, getUserRatings, getMovieRating };
