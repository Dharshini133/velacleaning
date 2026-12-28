const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Address = require('../models/Address');
const HttpError = require('../utils/httpError');
const { estimate } = require('../utils/bookingPricing');
const { findCoupon } = require('./couponService');
const { getAvailableEmployees, durationOf } = require('./availabilityService');
const { rescheduleBooking, releaseEmployee } = require('./assignmentService');
const { computeEnd } = require('../utils/duration');
const S = require('../utils/schedule');
const { applyCoupon } = require('../utils/bookingPricing');

const isId = (value) => mongoose.isValidObjectId(value);
const userId = (user) => user?._id || user?.id;

function requireCustomer(user) {
  if (!userId(user) || user.role !== 'customer') throw new HttpError(403, 'Customer access required');
}

async function findCustomerBooking(user, id) {
  if (!isId(id)) throw new HttpError(400, 'Invalid booking id');
  const booking = await Booking.findById(id);
  if (!booking) throw new HttpError(404, 'Booking not found');
  if (user.role === 'owner') return booking;
  if (user.role === 'employee' && String(booking.assignedEmployee) === String(userId(user))) return booking;
  if (user.role === 'customer' && String(booking.customer) === String(userId(user))) return booking;
  throw new HttpError(404, 'Booking not found');
}

function parseSlotStart(value, now = new Date()) {
  const start = new Date(value);
  if (!value || Number.isNaN(start.getTime())) throw new HttpError(400, 'Choose a valid booking time');
  const dateString = S.istDateString(start);
  if (!S.isWithinBookingWindow(dateString, now)) {
    throw new HttpError(400, `Choose a date within the next ${S.BOOKING_WINDOW_DAYS} days`);
  }
  if (!S.meetsMinNotice(start, now)) throw new HttpError(400, `Bookings need at least ${S.MIN_NOTICE_HOURS} hours notice`);
  const isSlot = S.buildSlotsForDate(dateString).some((slot) => slot.start.getTime() === start.getTime());
  if (!isSlot) throw new HttpError(400, 'Choose one of the available time slots');
  return start;
}

async function resolveAddress(user, body) {
  if (body.addressId) {
    if (!isId(body.addressId)) throw new HttpError(400, 'Invalid address id');
    const saved = await Address.findOne({ _id: body.addressId, user: userId(user) }).lean();
    if (!saved) throw new HttpError(404, 'Address not found');
    return { label: saved.label, line: saved.line, city: saved.city, pincode: saved.pincode };
  }

  if (body.address && typeof body.address === 'object') {
    return {
      label: body.address.label,
      line: body.address.line,
      city: body.address.city,
      pincode: body.address.pincode,
    };
  }

  const saved = await Address.findOne({ user: userId(user), isDefault: true }).lean();
  if (saved) return { label: saved.label, line: saved.line, city: saved.city, pincode: saved.pincode };

  if (user.address && user.city && user.pincode) {
    return { label: 'Home', line: user.address, city: user.city, pincode: user.pincode };
  }
  throw new HttpError(400, 'Provide a booking address');
}

async function createBooking({ user, body, files = [] }) {
  requireCustomer(user);
  if (!isId(body.serviceId)) throw new HttpError(400, 'Invalid service id');
  const service = await Service.findOne({ _id: body.serviceId, isActive: true }).lean();
  if (!service) throw new HttpError(404, 'Service not found');

  const start = parseSlotStart(body.slotStart || body.scheduledStart);
  const end = computeEnd(start, durationOf(service));
  const employees = await getAvailableEmployees({ service, start, end });
  if (!employees.length) throw new HttpError(409, 'No employees are available for this time slot');

  const couponCode = String(body.couponCode || '').trim().toUpperCase();
  const coupon = couponCode ? await findCoupon(couponCode) : undefined;
  const pricing = estimate({
    service,
    property: body.property,
    selection: body.selection,
    coupon: couponCode ? (coupon || null) : undefined,
  });
  if (couponCode && (!coupon || !applyCoupon(coupon, pricing.subtotal).valid)) {
    throw new HttpError(400, pricing.couponMessage || 'Invalid coupon code');
  }

  const address = await resolveAddress(user, body);
  const imagePaths = files.map((file) => `/uploads/bookings/${file.filename}`);
  const paymentMethod = ['online', 'cash'].includes(body.paymentMethod) ? body.paymentMethod : undefined;
  const booking = await Booking.create({
    customer: userId(user),
    service: service._id,
    serviceSnapshot: {
      name: service.name,
      type: service.type,
      subCategory: service.subCategory,
      startingPrice: service.startingPrice,
      durationMinutes: durationOf(service),
    },
    selection: body.selection || {},
    scheduledStart: start,
    scheduledEnd: end,
    timeSlotLabel: S.buildSlotsForDate(S.istDateString(start)).find((slot) => slot.start.getTime() === start.getTime())?.label,
    property: pricing.property,
    address,
    problemDescription: String(body.problemDescription || '').trim(),
    images: imagePaths,
    pricing: {
      base: pricing.base,
      adjustments: pricing.adjustments,
      addons: pricing.addons,
      lines: pricing.lines,
      subtotal: pricing.subtotal,
      discount: pricing.discount,
      couponCode: pricing.couponCode,
      taxableAmount: pricing.taxableAmount,
      gst: pricing.gst,
      gstRate: pricing.gstRate,
      total: pricing.total,
      isEstimate: pricing.isEstimate,
    },
    paymentMethod,
    statusHistory: [{ status: 'Pending', by: userId(user), role: user.role, note: 'Booking placed' }],
  });

  await Service.updateOne({ _id: service._id }, { $inc: { bookingCount: 1 } });
  return booking;
}

async function listMyBookings({ user, query = {} }) {
  requireCustomer(user);
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 10));
  const filter = { customer: userId(user) };

  if (query.status) {
    filter.status = query.status;
  } else if (query.tab === 'cancelled') {
    filter.status = 'Cancelled';
  } else if (query.tab === 'history') {
    filter.status = { $in: ['Completed', 'Rejected'] };
  } else if (query.tab === 'upcoming') {
    filter.status = { $in: ['Pending', 'Confirmed', 'Assigned', 'Accepted', 'In Progress'] };
  }

  if (query.q) {
    const text = String(query.q).trim().slice(0, 80);
    if (text) filter.bookingId = { $regex: text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .sort({ scheduledStart: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('assignedEmployee', 'fullName mobile')
      .lean(),
    Booking.countDocuments(filter),
  ]);
  return { bookings, total, page, limit, pages: Math.ceil(total / limit) };
}

async function getBookingFor({ user, id }) {
  const booking = await findCustomerBooking(user, id);
  return booking.populate('assignedEmployee', 'fullName mobile');
}

async function rescheduleByCustomer({ user, id, slotStart }) {
  requireCustomer(user);
  const booking = await findCustomerBooking(user, id);
  const start = parseSlotStart(slotStart);
  const end = computeEnd(start, booking.serviceSnapshot?.durationMinutes || 120);
  const employees = await getAvailableEmployees({
    service: booking.serviceSnapshot || {},
    start,
    end,
    excludeBookingId: booking._id,
  });
  if (!employees.length) throw new HttpError(409, 'No employees are available for this time slot');
  return rescheduleBooking({
    bookingId: booking._id,
    newStart: start,
    actor: { id: userId(user), role: user.role },
  });
}

async function cancelByCustomer({ user, id, reason }) {
  requireCustomer(user);
  const booking = await findCustomerBooking(user, id);
  const cleanReason = String(reason || '').trim().slice(0, 500);
  const cancelled = await releaseEmployee({
    bookingId: booking._id,
    actor: { id: userId(user), role: user.role },
    mode: 'cancel',
    reason: cleanReason || 'Cancelled by customer',
  });
  const freeCancellationHours = S.FREE_CANCELLATION_HOURS;
  const lateCancellation = booking.scheduledStart.getTime() - Date.now() < freeCancellationHours * 60 * 60 * 1000;
  return { booking: cancelled, lateCancellation };
}

module.exports = {
  createBooking,
  listMyBookings,
  getBookingFor,
  rescheduleByCustomer,
  cancelByCustomer,
};
