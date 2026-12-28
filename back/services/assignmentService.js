const mongoose = require('mongoose');
const User = require('../models/User');
const Booking = require('../models/Booking');
const EmployeeLock = require('../models/EmployeeLock');
const HttpError = require('../utils/httpError');
const { BLOCKING_STATUSES, canTransition } = require('../utils/bookingStatus');
const { computeEnd } = require('../utils/duration');
const S = require('../utils/schedule');

const isId = (v) => mongoose.isValidObjectId(v);

/*
 * Why the EmployeeLock?
 * MongoDB transactions use snapshot isolation. Two owners assigning two OVERLAPPING bookings to the same employee at the same
 * moment would each read "no conflict" and then both commit (write skew), because they update two different booking documents.
 * Fix: before checking, every transaction increments the SAME EmployeeLock document of that employee. MongoDB then raises a
 * WriteConflict for the second transaction, withTransaction() retries it, and on the retry it can see the first assignment and
 * returns 409. So the check + write behave as if they were serialised per employee.
 */
async function ensureLock(employeeId) {
  try {
    await EmployeeLock.updateOne({ employee: employeeId }, { $setOnInsert: { version: 0 } }, { upsert: true });
  } catch (e) {
    if (e.code !== 11000) throw e; // another request created it at the same moment: fine
  }
}

// Runs inside a transaction: lock the employee, then look for overlapping blocking bookings.
async function assertEmployeeFree({ employeeId, start, end, excludeBookingId, session }) {
  await EmployeeLock.findOneAndUpdate({ employee: employeeId }, { $inc: { version: 1 } }, { new: true, session });
  const buf = S.expandWithBuffer(start, end);
  const filter = {
    assignedEmployee: employeeId,
    status: { $in: BLOCKING_STATUSES },
    scheduledStart: { $lt: buf.end },
    scheduledEnd: { $gt: buf.start },
  };
  if (excludeBookingId) filter._id = { $ne: excludeBookingId };
  const conflicts = await Booking.find(filter).session(session).select('bookingId scheduledStart scheduledEnd').lean();
  if (conflicts.length) {
    throw new HttpError(409, 'This employee already has a booking that overlaps (or is within 30 minutes of) this time', {
      conflicts: conflicts.map((c) => ({ bookingId: c.bookingId, start: c.scheduledStart, end: c.scheduledEnd })),
    });
  }
  if (await S.isOnLeave(employeeId, start, end)) throw new HttpError(409, 'Employee is on leave for this time');
}

// Runs fn(session) in a transaction and returns its value (withTransaction may retry fn, so fn must be repeatable)
async function inTransaction(fn) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => { result = await fn(session); });
    return result;
  } finally {
    await session.endSession();
  }
}

const history = (status, actor, note) => ({ status, by: actor?.id, role: actor?.role, at: new Date(), note });

async function assignEmployee({ bookingId, employeeId, actor }) {
  if (!isId(bookingId)) throw new HttpError(400, 'Invalid booking id');
  if (!isId(employeeId)) throw new HttpError(400, 'Invalid employee id');
  await ensureLock(employeeId);

  return inTransaction(async (session) => {
    const booking = await Booking.findById(bookingId).session(session);
    if (!booking) throw new HttpError(404, 'Booking not found');
    if (!canTransition(booking.status, 'Assigned')) throw new HttpError(400, `A booking in "${booking.status}" status cannot be assigned`);

    const employee = await User.findOne({ _id: employeeId, role: 'employee', isActive: true }).session(session).lean();
    if (!employee) throw new HttpError(404, 'Employee not found or inactive');
    if (!S.employeeMatchesService(employee, booking.serviceSnapshot || {})) throw new HttpError(400, 'Employee skills do not match this service');

    await assertEmployeeFree({ employeeId: employee._id, start: booking.scheduledStart, end: booking.scheduledEnd, excludeBookingId: booking._id, session });

    const reassigned = booking.status === 'Assigned';
    booking.assignedEmployee = employee._id;
    booking.status = 'Assigned';
    booking.statusHistory.push(history('Assigned', actor, reassigned ? `Re-assigned to ${employee.fullName}` : `Assigned to ${employee.fullName}`));
    await booking.save({ session });
    return booking;
  });
}

// Employee rejected the job or the booking is cancelled: free the employee and move the booking to the right status.
async function releaseEmployee({ bookingId, actor, mode, reason }) {
  if (!isId(bookingId)) throw new HttpError(400, 'Invalid booking id');
  if (!['reject', 'cancel'].includes(mode)) throw new HttpError(400, 'mode must be reject or cancel');
  return inTransaction(async (session) => {
    const booking = await Booking.findById(bookingId).session(session);
    if (!booking) throw new HttpError(404, 'Booking not found');
    if (mode === 'reject') {
      if (booking.status !== 'Assigned') throw new HttpError(400, 'Only an Assigned job can be rejected');
      booking.statusHistory.push(history('Rejected', actor, reason || 'Rejected by employee'));
      booking.statusHistory.push(history('Confirmed', actor, 'Returned for re-assignment'));
      booking.rejectionReason = reason;
      booking.status = 'Confirmed';
    } else {
      if (!canTransition(booking.status, 'Cancelled')) throw new HttpError(400, `A booking in "${booking.status}" status cannot be cancelled`);
      booking.statusHistory.push(history('Cancelled', actor, reason || 'Cancelled'));
      booking.cancellationReason = reason;
      booking.cancelledBy = actor?.id;
      booking.status = 'Cancelled';
    }
    booking.assignedEmployee = null;
    await booking.save({ session });
    return booking;
  });
}

// Change the date/time. If an employee is assigned, the same locked overlap check runs; on failure nothing changes.
async function rescheduleBooking({ bookingId, newStart, actor, now = new Date() }) {
  if (!isId(bookingId)) throw new HttpError(400, 'Invalid booking id');
  const start = new Date(newStart);
  if (Number.isNaN(start.getTime())) throw new HttpError(400, 'Invalid date/time');
  if (!S.isWithinBookingWindow(S.istDateString(start), now)) throw new HttpError(400, `Choose a date within the next ${S.BOOKING_WINDOW_DAYS} days`);
  if (!S.meetsMinNotice(start, now)) throw new HttpError(400, `Bookings need at least ${S.MIN_NOTICE_HOURS} hours notice`);

  const pre = await Booking.findById(bookingId).select('assignedEmployee').lean();
  if (pre?.assignedEmployee) await ensureLock(pre.assignedEmployee);

  return inTransaction(async (session) => {
    const booking = await Booking.findById(bookingId).session(session);
    if (!booking) throw new HttpError(404, 'Booking not found');
    if (!['Pending', 'Confirmed', 'Assigned', 'Accepted'].includes(booking.status)) throw new HttpError(400, `A booking in "${booking.status}" status cannot be rescheduled`);

    const end = computeEnd(start, booking.serviceSnapshot?.durationMinutes || 120);
    if (booking.assignedEmployee) {
      await assertEmployeeFree({ employeeId: booking.assignedEmployee, start, end, excludeBookingId: booking._id, session });
    }
    const slot = S.buildSlotsForDate(S.istDateString(start)).find((s) => s.start.getTime() === start.getTime());
    booking.scheduledStart = start;
    booking.scheduledEnd = end;
    if (slot) booking.timeSlotLabel = slot.label;
    booking.statusHistory.push(history(booking.status, actor, 'Rescheduled'));
    await booking.save({ session });
    return booking;
  });
}

module.exports = { assignEmployee, releaseEmployee, rescheduleBooking, assertEmployeeFree };