const router = require('express').Router();
const c = require('../controllers/profileController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.put('/', c.updateProfile);
router.get('/addresses', authorize('customer'), c.listAddresses);
router.post('/addresses', authorize('customer'), c.addAddress);
router.put('/addresses/:id', authorize('customer'), c.updateAddress);
router.delete('/addresses/:id', authorize('customer'), c.deleteAddress);

module.exports = router;