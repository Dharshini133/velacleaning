const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
    type: { type: String, enum: ['cleaning', 'maintenance'], required: true, index: true },
    subCategory: { type: String, required: true, trim: true, index: true }, // e.g. "Kitchen Cleaning", "Plumbing Services"
    description: { type: String, required: true, trim: true, maxlength: 500 },
    image: { type: String, default: '' }, // image URL (optional; UI shows an icon banner if empty)
    startingPrice: { type: Number, required: true, min: 0, index: true },
    duration: { type: String, required: true, trim: true }, // e.g. "2-3 hrs"
    details: [{ type: String, trim: true }],
    isActive: { type: Boolean, default: true, index: true },
    bookingCount: { type: Number, default: 0, index: true }, // used for popularity sort (updated in booking phase)
  },
  { timestamps: true }
);

serviceSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Service', serviceSchema);