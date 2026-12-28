const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const HttpError = require('../utils/httpError');
const { getAvailableEmployees } = require('../services/availabilityService');
const { assignEmployee } = require('../services/assignmentService');
const { STATUSES } = require('../utils/bookingStatus');

// GET /api/admin/bookings
exports.list = async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const filter = {};
    if (req.query.status) {
      if (!STATUSES.includes(req.query.status)) throw new HttpError(400, 'Invalid booking status');
      filter.status = req.query.status;
    }

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('customer', 'fullName')
        .populate('service', 'name')
        .populate('assignedEmployee', 'fullName')
        .lean(),
      Booking.countDocuments(filter),
    ]);
    res.json({ bookings, total, page, limit, pages: Math.ceil(total / limit) });
  } catch (e) { next(e); }
};

// GET /api/admin/bookings/:id/available-employees
exports.availableEmployees = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid booking id');
    const booking = await Booking.findById(req.params.id).lean();
    if (!booking) throw new HttpError(404, 'Booking not found');
    const service = booking.serviceSnapshot?.type ? booking.serviceSnapshot : await Service.findById(booking.service).lean();
    const employees = await getAvailableEmployees({ service, start: booking.scheduledStart, end: booking.scheduledEnd, excludeBookingId: booking._id });
    res.json({ employees });
  } catch (e) { next(e); }
};

// PUT /api/admin/bookings/:id/assign   body { employeeId }
exports.assign = async (req, res, next) => {
  try {
    const booking = await assignEmployee({
      bookingId: req.params.id,
      employeeId: req.body?.employeeId,
      actor: { id: req.user._id, role: req.user.role },
    });
    res.json({ message: 'Employee assigned', booking });
  } catch (e) {
    if (e.status === 409) return res.status(409).json({ message: e.message, conflicts: e.conflicts || [] });
    next(e);
  }
};