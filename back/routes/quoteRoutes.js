const router = require('express').Router();
const c = require('../controllers/quoteController');

router.get('/config', c.config);
router.post('/', c.quote);

module.exports = router;