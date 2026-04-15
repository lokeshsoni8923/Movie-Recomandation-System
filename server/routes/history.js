const router = require('express').Router();
const { body } = require('express-validator');
const { logHistory, getHistory } = require('../controllers/historyController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(authenticate);

router.post(
  '/',
  [
    body('movieId').isInt({ min: 1 }),
    body('watchDurationPct').optional().isFloat({ min: 0, max: 1 }),
  ],
  validate,
  logHistory
);

router.get('/', getHistory);

module.exports = router;
