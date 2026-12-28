const mongoose = require('mongoose');

// One tiny document per employee. Every assignment transaction increments it first, so two concurrent
// assignments for the same employee write the SAME document and MongoDB raises a WriteConflict for one of them.
// Without this, snapshot isolation lets both transactions read "no overlap" and both commit (write skew).
const lockSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  version: { type: Number, default: 0 },
});

module.exports = mongoose.model('EmployeeLock', lockSchema);