// Scheduling constants + pure helpers. Business time is India time (UTC+5:30, no DST); Dates are stored in UTC.
const SLOT_START_HOURS = [8, 10, 12, 14, 16]; // 2-hour slots: 8-10 ... 16-18
const SLOT_LENGTH_HOURS = 2;
const MIN_NOTICE_HOURS = 3;
const BOOKING_WINDOW_DAYS = 14;
const TRAVEL_BUFFER_MINUTES = 30;
const FREE_CANCELLATION_HOURS = 4;   // cancelling later than this = late cancellation (fee is handled in the payment phase)
const MIN_RESCHEDULE_NOTICE_HOURS = 3; // a booking cannot be moved when it starts in less than this
const MAX_RESCHEDULES = 3;
const WORK_START_HOUR = 8;
const WORK_END_HOUR = 18;
const WORKING_DAYS = [0, 1, 2, 3, 4, 5, 6]; // 0 = Sunday ... 6 = Saturday (change here to skip days)
const IST_OFFSET_MIN = 330;
const IST_MS = IST_OFFSET_MIN * 60000;

// "IST view" of a Date: read the result with getUTC* methods
const toIST = (d) => new Date(new Date(d).getTime() + IST_MS);
const fromIST = (y, mo, d, h = 0, mi = 0) => new Date(Date.UTC(y, mo - 1, d, h, mi) - IST_MS);
const pad = (n) => String(n).padStart(2, '0');
const istDateString = (d) => { const t = toIST(d); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`; };

function parseDateString(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const check = new Date(Date.UTC(y, mo - 1, d));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) return null;
  return { y, mo, d };
}

const hourLabel = (h) => `${h % 12 === 0 ? 12 : h % 12}:00 ${h >= 12 ? 'PM' : 'AM'}`;

function buildSlotsForDate(dateString) {
  const p = parseDateString(dateString);
  if (!p) return [];
  return SLOT_START_HOURS.map((h) => ({
    label: `${hourLabel(h)} - ${hourLabel(h + SLOT_LENGTH_HOURS)}`,
    start: fromIST(p.y, p.mo, p.d, h),
  }));
}

// touching intervals (a.end === b.start) do NOT overlap
const overlaps = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && aEnd > bStart;

const expandWithBuffer = (start, end, minutes = TRAVEL_BUFFER_MINUTES) => ({
  start: new Date(new Date(start).getTime() - minutes * 60000),
  end: new Date(new Date(end).getTime() + minutes * 60000),
});

function isWithinBookingWindow(dateString, now = new Date()) {
  const p = parseDateString(dateString);
  const t = parseDateString(istDateString(now));
  if (!p || !t) return false;
  const diff = Math.round((Date.UTC(p.y, p.mo - 1, p.d) - Date.UTC(t.y, t.mo - 1, t.d)) / 86400000);
  return diff >= 0 && diff < BOOKING_WINDOW_DAYS;
}

const meetsMinNotice = (start, now = new Date()) => new Date(start).getTime() >= now.getTime() + MIN_NOTICE_HOURS * 3600000;

function employeeMatchesService(employee, service) {
  const skills = (employee.skills || []).map((s) => String(s).trim().toLowerCase()).filter(Boolean);
  if (skills.length === 0 || skills.includes('all')) return true;
  return skills.includes(String(service.type || '').toLowerCase()) || skills.includes(String(service.subCategory || '').toLowerCase());
}

// Placeholder: the Leave Request module (later phase) plugs in here. Must stay async.
// eslint-disable-next-line no-unused-vars
async function isOnLeave(employeeId, start, end) { return false; }

module.exports = {
  SLOT_START_HOURS, SLOT_LENGTH_HOURS, MIN_NOTICE_HOURS, BOOKING_WINDOW_DAYS, TRAVEL_BUFFER_MINUTES,
  FREE_CANCELLATION_HOURS, MIN_RESCHEDULE_NOTICE_HOURS, MAX_RESCHEDULES,
  WORK_START_HOUR, WORK_END_HOUR, WORKING_DAYS, IST_OFFSET_MIN,
  toIST, fromIST, istDateString, parseDateString, buildSlotsForDate, overlaps, expandWithBuffer,
  isWithinBookingWindow, meetsMinNotice, employeeMatchesService, isOnLeave,
};