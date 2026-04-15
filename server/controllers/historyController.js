const HistoryModel = require('../models/History');

const logHistory = (req, res, next) => {
  try {
    const { movieId, watchDurationPct = 0 } = req.body;
    const entry = HistoryModel.log({ userId: req.user.id, movieId, watchDurationPct });
    res.status(201).json(entry);
  } catch (err) { next(err); }
};

const getHistory = (req, res, next) => {
  try {
    res.json(HistoryModel.getByUser(req.user.id));
  } catch (err) { next(err); }
};

module.exports = { logHistory, getHistory };
