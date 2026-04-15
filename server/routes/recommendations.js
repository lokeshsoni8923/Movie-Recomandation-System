const router = require('express').Router();
const { getRecommendations } = require('../controllers/recommendationController');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, getRecommendations);

module.exports = router;
