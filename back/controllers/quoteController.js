const { cfg, calculate } = require('../utils/painting');

// GET /api/quote/config  (rates and options for the UI)
exports.config = (req, res) => res.json({ config: cfg });

// POST /api/quote  (server-side price calculation)
exports.quote = (req, res, next) => {
  try { res.json({ quote: calculate(req.body) }); } catch (e) { next(e); }
};