const Coupon = require('../models/Coupon');

const pick = (b) => ({
  code: b.code, description: b.description, discountType: b.discountType, value: Number(b.value),
  minAmount: Number(b.minAmount) || 0, maxDiscount: Number(b.maxDiscount) || 0,
  expiresAt: b.expiresAt || undefined, isActive: b.isActive !== false,
});

// GET /api/coupons  (logged-in users: active, not expired)
exports.listActive = async (req, res, next) => {
  try {
    const now = new Date();
    const coupons = await Coupon.find({ isActive: true, $or: [{ expiresAt: { $exists: false } }, { expiresAt: null }, { expiresAt: { $gte: now } }] }).sort('-createdAt');
    res.json({ coupons });
  } catch (e) { next(e); }
};

exports.adminList = async (req, res, next) => {
  try { res.json({ coupons: await Coupon.find().sort('-createdAt') }); } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try { res.status(201).json({ coupon: await Coupon.create(pick(req.body)) }); } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const data = pick(req.body);
    if (!req.body.expiresAt) data.expiresAt = null;
    const c = await Coupon.findById(req.params.id);
    if (!c) return res.status(404).json({ message: 'Coupon not found' });
    Object.assign(c, data);
    await c.save();
    res.json({ coupon: c });
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const c = await Coupon.findByIdAndDelete(req.params.id);
    if (!c) return res.status(404).json({ message: 'Coupon not found' });
    res.json({ message: 'Coupon deleted' });
  } catch (e) { next(e); }
};

// POST /api/coupons/validate   body { code, amount }
const { validateCoupon } = require('../services/couponService');
exports.validate = async (req, res, next) => {
  try {
    const r = await validateCoupon(req.body?.code, req.body?.amount);
    res.json({ valid: r.valid, discount: r.discount, message: r.message });
  } catch (e) { next(e); }
};