const router = require('express').Router();
const { getWatchlist, addToWatchlist, removeFromWatchlist, getStatus } = require('../controllers/watchlistController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/',                    getWatchlist);
router.post('/',                   addToWatchlist);
router.delete('/:movieId',         removeFromWatchlist);
router.get('/status/:movieId',     getStatus);

module.exports = router;
