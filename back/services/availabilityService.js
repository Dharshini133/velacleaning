const User = require('../models/User');
const Booking = require('../models/Booking');
const HttpError = require('../utils/httpError');
const { BLOCKING_STATUSES } = require('../utils/bookingStatus');
const { parseDurationMinutes, computeEnd } = require('../utils/duration');
const S = require('../utils/schedule');

const durationOf = (service) => service.serviceSnapshot?.durationMinutes || parseDurationMinutes(service.duration);

// Active employees whose skills match the service
async function findCandidateEmployees(service, session) {
  const q = User.find({ role: 'employee', isActive: true }).select('_id fullName mobile skills');
  if (session) q.session(session);
  return (await q.lean()).filter((e) => S.employeeMatchesService(e, service));
}

// Employees free for the WHOLE [start, end) interval (+30 min travel buffer). 2 queries total, no per-employee queries.
async function getAvailableEmployees({ service, start, end, excludeBookingId, session }) {
  const candidates = await findCandidateEmployees(service, session);
  if (candidates.length === 0) return [];
  const buf = S.expandWithBuffer(start, end);
  const filter = {
    assignedEmployee: { $in: candidates.map((c) => c._id) },
    status: { $in: BLOCKING_STATUSES },
    scheduledStart: { $lt: buf.end },
    scheduledEnd: { $gt: buf.start },
  };
  if (excludeBookingId) filter._id = { $ne: excludeBookingId };
  const q = Booking.find(filter).select('assignedEmployee');
  if (session) q.session(session);
  const busy = new Set((await q.lean()).map((b) => String(b.assignedEmployee)));
  const free = [];
  for (const e of candidates) {
    if (busy.has(String(e._id))) continue;
    if (await S.isOnLeave(e._id, start, end)) continue;
    free.push(e);
  }
  return free;
}

// Slots for one day. Loads employees once and all their bookings for the day once, then checks every slot in memory.
async function getSlotAvailability({ service, dateString, now = new Date() }) {
  if (!S.parseDateString(dateString)) throw new HttpError(400, 'Date must be in YYYY-MM-DD format');
  if (!S.isWithinBookingWindow(dateString, now)) throw new HttpError(400, `Choose a date within the next ${S.BOOKING_WINDOW_DAYS} days`);

  const minutes = durationOf(service);
  const slots = S.buildSlotsForDate(dateString).map((s) => ({ ...s, end: computeEnd(s.start, minutes) }));
  const candidates = await findCandidateEmployees(service);

  let busyBookings = [];
  if (candidates.length) {
    const first = S.expandWithBuffer(slots[0].start, slots[0].start).start;
    const last = S.expandWithBuffer(slots[slots.length - 1].end, slots[slots.length - 1].end).end;
    busyBookings = await Booking.find({
      assignedEmployee: { $in: candidates.map((c) => c._id) },
      status: { $in: BLOCKING_STATUSES },
      scheduledStart: { $lt: last },
      scheduledEnd: { $gt: first },
    }).select('assignedEmployee scheduledStart scheduledEnd').lean();
  }

  const result = [];
  for (const slot of slots) {
    let availableCount = 0;
    if (S.meetsMinNotice(slot.start, now)) {
      const buf = S.expandWithBuffer(slot.start, slot.end);
      for (const e of candidates) {
        const conflict = busyBookings.some((b) => String(b.assignedEmployee) === String(e._id) && S.overlaps(b.scheduledStart, b.scheduledEnd, buf.start, buf.end));
        if (!conflict && !(await S.isOnLeave(e._id, slot.start, slot.end))) availableCount++;
      }
    }
    result.push({ label: slot.label, start: slot.start, end: slot.end, available: availableCount > 0, availableCount });
  }
  return result;
}

module.exports = { getAvailableEmployees, getSlotAvailability, findCandidateEmployees, durationOf };