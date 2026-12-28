const { bathroomConfig, calculateBathroomEstimate } = require('../services/bathroomPricing');

exports.config = (req, res) => res.json({ config: bathroomConfig });

exports.estimate = (req, res, next) => {
  try {
    res.json({ estimate: calculateBathroomEstimate(req.body) });
  } catch (error) {
    next(error);
  }
};
