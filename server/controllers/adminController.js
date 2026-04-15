const axios = require('axios');

const getAnalytics = async (req, res, next) => {
  try {
    const { data } = await axios.get(`${process.env.ML_SERVICE_URL}/analytics`, {
      timeout: 15000,
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAnalytics };
