const mongoose = require('mongoose');
const Service = require('../models/Service');
const HttpError = require('../utils/httpError');
const { estimate } = require('../utils/bookingPricing');
const { findCoupon } = require('../services/couponService');
const { getSlotAvailability } = require('../services/availabilityService');
const svc = require('../services/bookingService');
const { removeFiles } = require('../middleware/uploadBookingImages');

async function loadService(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid service id');
  const service = await Service.findById(id).lean();
  if (!service || !service.isActive) throw new HttpError(404, 'Service not found');
  return service;
}

// POST /api/bookings/estimate  (no DB write; the price always comes from the Service stored in the database)
exports.estimate = async (req, res, next) => {
  try {
    const { serviceId, property, selection, couponCode } = req.body || {};
    const service = await loadService(serviceId);
    const coupon = couponCode ? await findCoupon(couponCode) : undefined;
    const result = estimate({ service, property, selection, coupon: couponCode ? (coupon || null) : undefined });
    res.json({ estimate: result });
  } catch (e) { next(e); }
};

// GET /api/bookings/availability?serviceId=&date=YYYY-MM-DD
exports.availability = async (req, res, next) => {
  try {
    const service = await loadService(req.query.serviceId);
    const slots = await getSlotAvailability({ service, dateString: req.query.date });
    res.json({ date: req.query.date, slots });
  } catch (e) { next(e); }
};

// POST /api/bookings  (multipart/form-data; images in the "images" field)
exports.create = async (req, res, next) => {
  try {
    const booking = await svc.createBooking({ user: req.user, body: req.body || {}, files: req.files || [] });
    res.status(201).json({ message: 'Booking placed. We will confirm it shortly.', booking });
  } catch (e) { removeFiles(req.files); next(e); } // no orphan files when the booking is rejected
};

// GET /api/bookings/my?tab=upcoming|history|cancelled&status=&q=&page=&limit=
exports.my = async (req, res, next) => {
  try { res.json(await svc.listMyBookings({ user: req.user, query: req.query })); } catch (e) { next(e); }
};

// GET /api/bookings/:id
exports.getOne = async (req, res, next) => {
  try { res.json({ booking: await svc.getBookingFor({ user: req.user, id: req.params.id }) }); } catch (e) { next(e); }
};

// PUT /api/bookings/:id/reschedule   body { slotStart }
exports.reschedule = async (req, res, next) => {
  try {
    const booking = await svc.rescheduleByCustomer({ user: req.user, id: req.params.id, slotStart: req.body?.slotStart });
    res.json({ message: 'Booking rescheduled', booking });
  } catch (e) {
    if (e.status === 409) return res.status(409).json({ message: e.message, conflicts: e.conflicts || [] });
    next(e);
  }
};

// PUT /api/bookings/:id/cancel   body { reason }
exports.cancel = async (req, res, next) => {
  try {
    const r = await svc.cancelByCustomer({ user: req.user, id: req.params.id, reason: req.body?.reason });
    res.json({ message: r.lateCancellation ? 'Booking cancelled (late cancellation)' : 'Booking cancelled', lateCancellation: r.lateCancellation, booking: r.booking });
  } catch (e) { next(e); }
};