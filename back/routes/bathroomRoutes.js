const router = require('express').Router();
const controller = require('../controllers/bathroomController');

router.get('/config', controller.config);
router.post('/estimate', controller.estimate);

module.exports = router;
