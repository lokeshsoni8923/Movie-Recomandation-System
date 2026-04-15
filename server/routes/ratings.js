const router = require('express').Router();
const { body } = require('express-validator');
const { upsertRating, getUserRatings, getMovieRating } = require('../controllers/ratingController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(authenticate);

router.post(
  '/',
  [body('movieId').isInt({ min: 1 }), body('rating').isInt({ min: 1, max: 5 })],
  validate,
  upsertRating
);

router.get('/', getUserRatings);
router.get('/movie/:id', getMovieRating);

module.exports = router;
