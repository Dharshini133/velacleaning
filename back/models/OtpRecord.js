const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  otpHash: { type: String, required: true },
  payload: { type: Object, required: true }, // pending registration data (password already hashed)
  attempts: { type: Number, default: 0 },
  resendCount: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
});

// MongoDB auto-deletes the document once expiresAt passes
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('OtpRecord', otpSchema);
