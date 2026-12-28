const Coupon = require('../models/Coupon');
const { applyCoupon } = require('../utils/bookingPricing');

const normalize = (code) => String(code || '').trim().toUpperCase().slice(0, 20);

// Loads the coupon and applies the rules to the given amount (amount = subtotal before GST)
async function validateCoupon(code, amount) {
  const clean = normalize(code);
  if (!clean) return { valid: false, discount: 0, message: 'Enter a coupon code' };
  const coupon = await Coupon.findOne({ code: clean }).lean();
  if (!coupon) return { valid: false, discount: 0, message: 'Invalid coupon code' };
  return { ...applyCoupon(coupon, Number(amount) || 0), coupon };
}

const findCoupon = (code) => { const clean = normalize(code); return clean ? Coupon.findOne({ code: clean }).lean() : null; };

module.exports = { validateCoupon, findCoupon, normalize };