const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const c = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/auth');

// optional auth: lets owner see inactive services via getOne without forcing login
const optionalAuth = async (req, res, next) => {
  try {
    const h = req.headers.authorization || '';
    if (h.startsWith('Bearer ')) {
      const d = jwt.verify(h.slice(7), process.env.JWT_SECRET);
      req.user = await User.findById(d.id);
    }
  } catch { /* ignore */ }
  next();
};

router.get('/', c.list);
router.get('/subcategories', c.subCategories);
router.get('/admin/all', protect, authorize('owner'), c.adminList);
router.get('/:id', optionalAuth, c.getOne);
router.post('/', protect, authorize('owner'), c.create);
router.put('/:id', protect, authorize('owner'), c.update);
router.delete('/:id', protect, authorize('owner'), c.remove);

module.exports = router;