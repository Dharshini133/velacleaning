const { toIST, fromIST, WORK_START_HOUR, WORK_END_HOUR, WORKING_DAYS } = require('./schedule');

const WORK_HOURS_PER_DAY = 8; // 1 working day of effort = 8 hours (the calendar window 08:00-18:00 is wider, for breaks and travel)
const WORK_MINUTES_PER_DAY = WORK_HOURS_PER_DAY * 60;
const DEFAULT_MINUTES = 120;

// "1-2 hrs" -> 120 (upper bound), "30-60 mins" -> 60, "1 day" -> 480, "3-5 days" -> 2400
function parseDurationMinutes(text) {
  const m = /(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?\s*(minutes?|mins?|hours?|hrs?|days?)/i.exec(String(text || ''));
  if (!m) {
    console.warn(`[duration] Could not parse "${text}", using ${DEFAULT_MINUTES} minutes`);
    return DEFAULT_MINUTES;
  }
  const value = Number(m[2] || m[1]);
  const unit = m[3].toLowerCase();
  const perUnit = unit.startsWith('min') ? 1 : unit.startsWith('h') ? 60 : WORK_MINUTES_PER_DAY;
  return Math.round(value * perUnit);
}

const dayAt = (istDate, hour) => fromIST(istDate.getUTCFullYear(), istDate.getUTCMonth() + 1, istDate.getUTCDate(), hour, 0);
const isWorkingDay = (istDate) => WORKING_DAYS.includes(istDate.getUTCDay());

// Move a moment to the next working time (inside 08:00-18:00 IST on a working day)
function normalizeToWorkingTime(date) {
  let cursor = new Date(date);
  for (let guard = 0; guard < 400; guard++) {
    const ist = toIST(cursor);
    if (!isWorkingDay(ist)) { cursor = dayAt(new Date(ist.getTime() + 86400000), WORK_START_HOUR); continue; }
    const open = dayAt(ist, WORK_START_HOUR), close = dayAt(ist, WORK_END_HOUR);
    if (cursor < open) return open;
    if (cursor >= close) { cursor = dayAt(new Date(ist.getTime() + 86400000), WORK_START_HOUR); continue; }
    return cursor;
  }
  return cursor;
}

// End time of a job: only working hours count, so a long job continues from 08:00 the next day.
// e.g. start 16:00, 240 min -> 2h today + 2h tomorrow -> ends tomorrow 10:00
function computeEnd(start, durationMinutes) {
  let cursor = normalizeToWorkingTime(start);
  let remaining = Math.max(1, Math.round(durationMinutes));
  for (let guard = 0; guard < 2000; guard++) {
    const ist = toIST(cursor);
    const close = dayAt(ist, WORK_END_HOUR);
    const available = (close - cursor) / 60000;
    if (remaining <= available) return new Date(cursor.getTime() + remaining * 60000);
    remaining -= available;
    cursor = normalizeToWorkingTime(close);
  }
  throw new Error('computeEnd: duration too long');
}

module.exports = { parseDurationMinutes, computeEnd, normalizeToWorkingTime, WORK_MINUTES_PER_DAY };