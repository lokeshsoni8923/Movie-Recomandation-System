const axios = require('axios');
const HistoryModel = require('../models/History');
const RatingModel  = require('../models/Rating');
const UserModel    = require('../models/User');
const MovieModel   = require('../models/Movie');

const getRecommendations = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const history = HistoryModel.getRawByUser(userId);
    const ratings = RatingModel.getRawByUser(userId);
    const user    = UserModel.findById(userId);

    const payload = {
      user_id: userId,
      history,
      ratings,
      preferred_genres: user?.preferred_genres || [],
    };

    const { data } = await axios.post(
      `${process.env.ML_SERVICE_URL}/recommend`,
      payload,
      { timeout: 10000 }
    );

    const movies = MovieModel.findByIds(data.recommendations);
    res.json({ movies, strategy: data.strategy });
  } catch (err) {
    if (err.code === 'ECONNREFUSED' || err.code === 'ETIMEDOUT') {
      const fallback = MovieModel.findAll({ category: 'trending', limit: 10 });
      return res.json({ movies: fallback, strategy: 'fallback_trending' });
    }
    next(err);
  }
};

module.exports = { getRecommendations };
