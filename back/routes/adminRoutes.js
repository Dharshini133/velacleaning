const router = require('express').Router();
const c = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('owner'));
router.get('/stats', c.stats);
router.get('/employees', c.listEmployees);
router.post('/employees', c.createEmployee);
router.patch('/employees/:id/approve', c.approveEmployee);

module.exports = router;
