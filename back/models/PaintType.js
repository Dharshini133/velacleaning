const mongoose = require('mongoose');

const paintTypeSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true, maxlength: 40, match: /^[A-Za-z][A-Za-z0-9]*$/ },
    label: { type: String, required: true, trim: true, maxlength: 100 },
    finish: { type: String, required: true, trim: true, maxlength: 80 },
    washability: { type: String, required: true, trim: true, maxlength: 80 },
    image: { type: String, trim: true, maxlength: 2048, default: '' },
    sortOrder: { type: Number, min: 0, max: 10000, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

paintTypeSchema.index({ isActive: 1, sortOrder: 1 });

module.exports = mongoose.model('PaintType', paintTypeSchema);
