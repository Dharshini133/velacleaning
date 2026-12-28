const mongoose = require('mongoose');
const Counter = require('./Counter');
const { STATUSES } = require('../utils/bookingStatus');
const { istDateString } = require('../utils/schedule');

const { ObjectId } = mongoose.Schema.Types;

const lineSchema = new mongoose.Schema({ label: String, detail: String, amount: Number }, { _id: false });

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, required: true, unique: true }, // VC-2026-000123 (generated in pre-validate)
    customer: { type: ObjectId, ref: 'User', required: true },
    service: { type: ObjectId, ref: 'Service', required: true },
    // NOTE: a nested field literally called "type" must be written as { type: { type: String } }, otherwise Mongoose reads it as the schema type
    serviceSnapshot: { name: String, type: { type: String }, subCategory: String, startingPrice: Number, durationMinutes: Number },
    selection: { type: mongoose.Schema.Types.Mixed, default: {} }, // painting / tiles / polish options (validated server-side)

    scheduledStart: { type: Date, required: true },
    scheduledEnd: { type: Date, required: true },
    timeSlotLabel: String,

    property: {
      type: { type: String, enum: ['apartment', 'house', 'villa', 'office'], default: 'apartment' },
      bhk: Number, areaSqft: Number, floor: Number, liftAvailable: Boolean,
      rooms: Number, bathrooms: Number, balconies: Number,
    },
    address: {
      label: String,
      line: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      pincode: { type: String, required: true, match: /^\d{6}$/ },
    },
    problemDescription: { type: String, default: '', maxlength: 1000 },
    images: [String],

    pricing: {
      base: Number,
      adjustments: [lineSchema],
      addons: [lineSchema],
      lines: [lineSchema], // detailed lines (painting calculator)
      subtotal: Number,
      discount: { type: Number, default: 0 },
      couponCode: String,
      taxableAmount: Number,
      gst: Number,
      gstRate: Number,
      total: { type: Number, required: true },
      isEstimate: { type: Boolean, default: false },
    },

    status: { type: String, enum: STATUSES, default: 'Pending' },
    statusHistory: [{ status: String, by: { type: ObjectId, ref: 'User' }, role: String, at: { type: Date, default: Date.now }, note: String }],
    assignedEmployee: { type: ObjectId, ref: 'User', default: null },
    rejectionReason: String,
    cancellationReason: String,
    cancelledBy: { type: ObjectId, ref: 'User' },

    paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
    paymentMethod: { type: String, enum: ['online', 'cash'] },
  },
  { timestamps: true }
);

bookingSchema.index({ customer: 1, createdAt: -1 });
bookingSchema.index({ status: 1, scheduledStart: 1 });
bookingSchema.index({ assignedEmployee: 1, scheduledStart: 1, scheduledEnd: 1 });

bookingSchema.path('scheduledEnd').validate(function (end) {
  return !this.scheduledStart || end > this.scheduledStart;
}, 'scheduledEnd must be after scheduledStart');

// VC-<year>-<6 digit counter>; the counter is atomic, so ids never repeat even under concurrent requests
bookingSchema.statics.generateBookingId = async function generateBookingId(date = new Date()) {
  const year = istDateString(date).slice(0, 4);
  const c = await Counter.findOneAndUpdate({ _id: `booking-${year}` }, { $inc: { seq: 1 } }, { upsert: true, new: true });
  return `VC-${year}-${String(c.seq).padStart(6, '0')}`;
};

bookingSchema.pre('validate', async function setBookingId(next) {
  try {
    if (!this.bookingId) this.bookingId = await this.constructor.generateBookingId();
    next();
  } catch (e) { next(e); }
});

module.exports = mongoose.model('Booking', bookingSchema);