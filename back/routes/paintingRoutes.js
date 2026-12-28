const router = require('express').Router();
const c = require('../controllers/paintingController');
const { protect, authorize } = require('../middleware/auth');

router.get('/packages', c.listPackages);
router.get('/packages/admin/all', protect, authorize('owner'), c.adminListPackages);
router.get('/packages/:slug', c.getPackage);
router.get('/paint-types/admin/all', protect, authorize('owner'), c.adminListPaintTypes);
router.get('/paint-types', c.listPaintTypes);
router.post('/estimate', c.estimate);

router.post('/packages', protect, authorize('owner'), c.createPackage);
router.put('/packages/:id', protect, authorize('owner'), c.updatePackage);
router.delete('/packages/:id', protect, authorize('owner'), c.deletePackage);
router.put('/paint-types/:id', protect, authorize('owner'), c.updatePaintType);

module.exports = router;
