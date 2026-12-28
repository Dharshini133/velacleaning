const mongoose = require('mongoose');

const pricesSchema = new mongoose.Schema(
  {
    economy: { type: Number, required: true, min: 0, max: 10000000 },
    premium: { type: Number, required: true, min: 0, max: 10000000 },
    luxury: { type: Number, required: true, min: 0, max: 10000000 },
    superLuxury: { type: Number, required: true, min: 0, max: 10000000 },
  },
  { _id: false }
);

const paintingPackageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 120 },
    category: {
      type: String,
      required: true,
      enum: [
        'furnished-1bhk', 'furnished-2bhk', 'furnished-3bhk', 'furnished-4bhk',
        'unfurnished-1bhk', 'unfurnished-2bhk', 'unfurnished-3bhk', 'unfurnished-4bhk',
        'exterior',
      ],
      index: true,
    },
    furnishing: { type: String, required: true, enum: ['furnished', 'unfurnished', 'exterior'] },
    bhk: { type: Number, required: true, min: 0, max: 4 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    includes: {
      type: [{ type: String, trim: true, maxlength: 200 }],
      validate: [(items) => items.length <= 10, 'A package can have at most 10 inclusions'],
    },
    image: { type: String, trim: true, maxlength: 2048, default: '' },
    durationHours: { type: Number, required: true, min: 0.5, max: 240 },
    ratingAvg: { type: Number, min: 0, max: 5, default: 0 },
    ratingCount: { type: Number, min: 0, default: 0 },
    bookingCount: { type: Number, min: 0, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
    prices: { type: pricesSchema, required: true },
  },
  { timestamps: true }
);

paintingPackageSchema.index({ isActive: 1, category: 1, bhk: 1 });

module.exports = mongoose.model('PaintingPackage', paintingPackageSchema);
