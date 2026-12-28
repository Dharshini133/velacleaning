require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const PaintingPackage = require('../models/PaintingPackage');
const PaintType = require('../models/PaintType');

const paintTypes = [
  { key: 'economy', label: 'Economy non-washable', finish: 'Slightly smooth', washability: 'Non-washable', sortOrder: 1 },
  { key: 'premium', label: 'Premium semi-washable', finish: 'Smooth', washability: 'Semi-washable', sortOrder: 2 },
  { key: 'luxury', label: 'Luxury washable', finish: 'Velvet smooth', washability: 'Washable', sortOrder: 3 },
  { key: 'superLuxury', label: 'Super Luxury fully washable', finish: 'Ultra smooth', washability: 'Fully washable', sortOrder: 4 },
];

const packageSpecs = [
  { furnishing: 'furnished', bhk: 1, prices: { economy: 8999, premium: 11999, luxury: 15999, superLuxury: 19999 } },
  { furnishing: 'furnished', bhk: 2, prices: { economy: 15999, premium: 20999, luxury: 27999, superLuxury: 34999 } },
  { furnishing: 'furnished', bhk: 3, prices: { economy: 23999, premium: 31999, luxury: 41999, superLuxury: 50999 } },
  { furnishing: 'furnished', bhk: 4, prices: { economy: 33999, premium: 44999, luxury: 59999, superLuxury: 71999 } },
  { furnishing: 'unfurnished', bhk: 1, prices: { economy: 7999, premium: 10999, luxury: 14999, superLuxury: 18999 } },
  { furnishing: 'unfurnished', bhk: 2, prices: { economy: 13999, premium: 18999, luxury: 24999, superLuxury: 31999 } },
  { furnishing: 'unfurnished', bhk: 3, prices: { economy: 21999, premium: 28999, luxury: 37999, superLuxury: 46999 } },
  { furnishing: 'unfurnished', bhk: 4, prices: { economy: 31999, premium: 41999, luxury: 54999, superLuxury: 66999 } },
  { furnishing: 'exterior', bhk: 0, prices: { economy: 18999, premium: 24999, luxury: 32999, superLuxury: 39999 } },
];

function packageSample(spec) {
  const isExterior = spec.furnishing === 'exterior';
  const category = isExterior ? 'exterior' : `${spec.furnishing}-${spec.bhk}bhk`;
  const name = isExterior
    ? 'Exterior Painting'
    : `${spec.furnishing === 'furnished' ? 'Furnished' : 'Unfurnished'} ${spec.bhk} BHK Painting`;
  const slug = isExterior ? 'exterior-painting' : `${spec.furnishing}-${spec.bhk}bhk-painting`;
  return {
    name,
    slug,
    category,
    furnishing: spec.furnishing,
    bhk: spec.bhk,
    description: 'Editable sample package price. Final scope is confirmed during the site visit.',
    includes: isExterior
      ? ['Surface preparation and primer', 'Exterior-grade paint application', 'Work area cleanup']
      : ['Surface preparation and primer', 'Professional wall and ceiling painting', 'Furniture protection and work area cleanup'],
    image: '',
    durationHours: isExterior ? 32 : (spec.furnishing === 'furnished' ? 12 + spec.bhk * 8 : 10 + spec.bhk * 7),
    prices: spec.prices,
    isActive: true,
  };
}

(async () => {
  try {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not configured');
    await mongoose.connect(process.env.MONGO_URI);

    for (const paintType of paintTypes) {
      await PaintType.updateOne({ key: paintType.key }, { $setOnInsert: paintType }, { upsert: true });
    }

    let added = 0;
    for (const spec of packageSpecs) {
      const sample = packageSample(spec);
      const result = await PaintingPackage.updateOne({ slug: sample.slug }, { $setOnInsert: sample }, { upsert: true });
      if (result.upsertedCount) added += 1;
    }
    console.log(`Painting seed complete. New sample packages added: ${added}. Existing owner edits were preserved.`);
  } catch (error) {
    console.error('Painting seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  }
})();
