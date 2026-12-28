const router = require('express').Router();
const controller = require('../controllers/adminBookingController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('owner'));
router.get('/', controller.list);
router.get('/:id/available-employees', controller.availableEmployees);
router.put('/:id/assign', controller.assign);

module.exports = router;
