const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const c = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const strict = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { message: 'Too many attempts. Try again later.' } });

router.post('/register', strict, c.register);
router.post('/employee-signup', strict, c.registerEmployee);
router.post('/owner-signup', strict, c.registerOwner);
router.post('/verify-otp', strict, c.verifyOtp);
router.post('/resend-otp', strict, c.resendOtp);
router.post('/login', strict, c.login);
router.post('/forgot-password', strict, c.forgotPassword);
router.post('/reset-password/:token', strict, c.resetPassword);
router.get('/me', protect, c.me);
router.put('/change-password', protect, c.changePassword);

module.exports = router;
