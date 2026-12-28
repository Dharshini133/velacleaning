const router = require('express').Router();
const c = require('../controllers/couponController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', c.listActive);
router.post('/validate', c.validate);
router.get('/admin/all', authorize('owner'), c.adminList);
router.post('/', authorize('owner'), c.create);
router.put('/:id', authorize('owner'), c.update);
router.delete('/:id', authorize('owner'), c.remove);

module.exports = router;