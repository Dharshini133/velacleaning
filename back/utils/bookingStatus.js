// Single source of truth for booking statuses (used by owner/employee/customer features in later phases).
const STATUSES = ['Pending', 'Confirmed', 'Assigned', 'Accepted', 'In Progress', 'Completed', 'Cancelled', 'Rejected'];

// Statuses that block an employee's calendar (see utils/schedule.js)
const BLOCKING_STATUSES = ['Assigned', 'Accepted', 'In Progress'];

const TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Assigned', 'Cancelled'],
  Assigned: ['Assigned', 'Accepted', 'Rejected', 'Cancelled'], // Assigned -> Assigned = owner re-assigns another employee
  Accepted: ['In Progress', 'Cancelled'],
  'In Progress': ['Completed'],
  Completed: [],
  Cancelled: [],
  Rejected: ['Confirmed'], // an employee rejection puts the booking back to Confirmed for re-assignment
};

const canTransition = (from, to) => Boolean(TRANSITIONS[from] && TRANSITIONS[from].includes(to));

module.exports = { STATUSES, BLOCKING_STATUSES, TRANSITIONS, canTransition };