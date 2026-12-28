const { kitchenConfig, calculateKitchenEstimate } = require('../services/kitchenPricing');

exports.config = (req, res) => {
  res.json({ config: kitchenConfig });
};

exports.estimate = (req, res, next) => {
  try {
    res.json({ estimate: calculateKitchenEstimate(req.body) });
  } catch (error) {
    next(error);
  }
};
