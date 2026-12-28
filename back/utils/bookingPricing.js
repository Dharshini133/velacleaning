// Server-side booking price engine. Pure functions (no DB), so they are easy to test.
const { calculate: paintingCalculate } = require('./painting');
const HttpError = require('./httpError');

// ---- tune everything here ----
const config = {
  gstRate: 0.18,
  bhkFactors: [[1, 1.0], [2, 1.35], [3, 1.7], [4, 2.1]], // 5+ BHK -> bhkFactorMax
  bhkFactorMax: 2.5,
  areaFactors: [[600, 1.0], [900, 1.35], [1300, 1.7], [1800, 2.1]], // used when bhk is missing (upper limit sq ft -> factor)
  areaFactorMax: 2.5,
  extraBathroomFee: 150, // per bathroom beyond the first
  balconyFee: 100,       // per balcony
  // only these services scale with property size; single-item services (Sofa Cleaning, Tap Repair...) do not
  propertyScaledSubCategories: ['Home Cleaning'],
  propertyScaledNames: ['Move-In Cleaning', 'Move-Out Cleaning', 'Outdoor Cleaning'],
  paintingSubCategory: 'Painting and Upgrade',
};

const num = (v, min, max, d) => { v = Number(v); return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d; };
const int = (v, min, max, d) => Math.round(num(v, min, max, d));
const round = (n) => Math.round(n);
const PROPERTY_TYPES = ['apartment', 'house', 'villa', 'office'];

function sanitizeProperty(p = {}) {
  const hasBhk = p.bhk !== undefined && p.bhk !== null && p.bhk !== '';
  return {
    type: PROPERTY_TYPES.includes(p.type) ? p.type : 'apartment',
    bhk: hasBhk ? int(p.bhk, 1, 10, 1) : undefined,
    areaSqft: p.areaSqft ? int(p.areaSqft, 100, 20000, 0) || undefined : undefined,
    floor: p.floor !== undefined && p.floor !== '' ? int(p.floor, 0, 100, 0) : undefined,
    liftAvailable: p.liftAvailable === undefined ? undefined : Boolean(p.liftAvailable),
    rooms: p.rooms !== undefined && p.rooms !== '' ? int(p.rooms, 0, 30, 0) : undefined,
    bathrooms: int(p.bathrooms, 0, 10, 1),
    balconies: int(p.balconies, 0, 10, 0),
  };
}

function propertyFactor(property) {
  if (property.bhk) {
    const hit = config.bhkFactors.find(([b]) => b === property.bhk);
    return hit ? hit[1] : config.bhkFactorMax;
  }
  if (property.areaSqft) {
    const hit = config.areaFactors.find(([limit]) => property.areaSqft <= limit);
    return hit ? hit[1] : config.areaFactorMax;
  }
  return 1.0;
}

const isPropertyScaled = (service) =>
  config.propertyScaledSubCategories.includes(service.subCategory) || config.propertyScaledNames.includes(service.name);

// Coupon rules: exists/active/not expired/min amount; percent capped by maxDiscount; flat never exceeds the amount.
function applyCoupon(coupon, amount, now = new Date()) {
  if (!coupon) return { valid: false, discount: 0, message: 'Invalid coupon code' };
  if (!coupon.isActive) return { valid: false, discount: 0, message: 'Coupon is not active' };
  if (coupon.expiresAt && new Date(coupon.expiresAt) < now) return { valid: false, discount: 0, message: 'Coupon expired' };
  if (amount < (coupon.minAmount || 0)) return { valid: false, discount: 0, message: `Minimum booking amount is ₹${coupon.minAmount}` };
  let discount = coupon.discountType === 'percent' ? round((amount * coupon.value) / 100) : coupon.value;
  if (coupon.discountType === 'percent' && coupon.maxDiscount > 0) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.max(0, Math.min(discount, amount));
  return { valid: true, discount, message: `Coupon applied: ₹${discount} off` };
}

function estimate({ service, property, selection, coupon, now = new Date() }) {
  if (!service) throw new HttpError(404, 'Service not found');
  const prop = sanitizeProperty(property);
  const adjustments = [];
  const addons = [];
  let lines = [];
  let base;
  let isEstimate = false;

  if (service.subCategory === config.paintingSubCategory) {
    // Painting & Upgrade: the existing painting calculator is the single source of truth
    const q = paintingCalculate(selection || {});
    base = q.subtotal;
    lines = q.lines;
    isEstimate = true;
  } else if (service.type === 'cleaning') {
    base = service.startingPrice;
    if (isPropertyScaled(service)) {
      const factor = propertyFactor(prop);
      const scaled = round(service.startingPrice * factor);
      if (scaled !== base) adjustments.push({ label: `Property size adjustment (x${factor})`, amount: scaled - base });
      if (prop.bathrooms > 1) addons.push({ label: `Extra bathrooms (${prop.bathrooms - 1})`, detail: `₹${config.extraBathroomFee} each`, amount: (prop.bathrooms - 1) * config.extraBathroomFee });
      if (prop.balconies > 0) addons.push({ label: `Balconies (${prop.balconies})`, detail: `₹${config.balconyFee} each`, amount: prop.balconies * config.balconyFee });
    }
  } else if (service.type === 'maintenance') {
    base = service.startingPrice; // final price is confirmed after inspection
    isEstimate = true;
  } else {
    throw new HttpError(400, 'Unsupported service type');
  }

  const subtotal = base + adjustments.reduce((s, a) => s + a.amount, 0) + addons.reduce((s, a) => s + a.amount, 0);

  let discount = 0; let couponCode; let couponMessage;
  // undefined = no coupon entered; null = a code was entered but no such coupon exists
  if (coupon !== undefined) {
    const r = applyCoupon(coupon, subtotal, now);
    couponMessage = r.message;
    if (r.valid) { discount = r.discount; couponCode = coupon.code; }
  }

  const taxableAmount = subtotal - discount;
  const gst = round(taxableAmount * config.gstRate);
  return {
    base, adjustments, addons, lines, subtotal, discount, couponCode, couponMessage,
    taxableAmount, gst, gstRate: config.gstRate, total: taxableAmount + gst, isEstimate, property: prop,
  };
}

module.exports = { config, estimate, applyCoupon, sanitizeProperty, propertyFactor };