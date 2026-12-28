const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, minlength: 3, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    mobile: { type: String, required: true, match: /^[6-9]\d{9}$/ },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['customer', 'owner', 'employee'], default: 'customer', index: true },
    approvalStatus: { type: String, enum: ['pending', 'approved'], default: 'approved', index: true },
    address: String,
    city: String,
    pincode: { type: String, match: /^\d{6}$/ },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    skills: [String],
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
