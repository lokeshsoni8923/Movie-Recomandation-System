const router = require('express').Router();
const { getMovies, getMovieById, searchMovies, getCategories, getTrailer, getDetails } = require('../controllers/movieController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', getMovies);
router.get('/search', searchMovies);
router.get('/categories', getCategories);
router.get('/:id/trailer', getTrailer);
router.get('/:id/details', getDetails);
router.get('/:id', getMovieById);

module.exports = router;
