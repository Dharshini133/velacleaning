const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const c = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');
const { uploadBookingImages } = require('../middleware/uploadBookingImages');

const limiter = rateLimit({ windowMs: 60 * 1000, max: 60, message: { message: 'Too many requests. Please slow down.' } });
const createLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 30, message: { message: 'Too many bookings created. Please try again later.' } });
const customerOnly = [protect, authorize('customer')];

router.post('/estimate', ...customerOnly, limiter, c.estimate);
router.get('/availability', ...customerOnly, limiter, c.availability);
router.post('/', ...customerOnly, createLimiter, uploadBookingImages, c.create);
router.get('/my', ...customerOnly, c.my);
router.put('/:id/reschedule', ...customerOnly, c.reschedule);
router.put('/:id/cancel', ...customerOnly, c.cancel);
// detail: customer (own), owner (any), employee (only assigned to them) – checked inside the service
router.get('/:id', protect, c.getOne);

module.exports = router;