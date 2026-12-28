const { cfg } = require('../utils/painting');

class EstimateInputError extends Error {
  constructor(message) {
    super(message);
    this.name = 'EstimateInputError';
    this.status = 400;
  }
}

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function boundedNumber(value, field, min, max, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new EstimateInputError(`${field} must be a valid number`);
  return Math.min(max, Math.max(min, parsed));
}

function getHomeDetails(rawExtras, paintingPackage) {
  const extras = rawExtras === undefined ? {} : rawExtras;
  if (!isRecord(extras)) throw new EstimateInputError('extras must be an object');

  const allowed = new Set(['carpetArea', 'bedrooms', 'bathrooms']);
  const unknown = Object.keys(extras).find((key) => !allowed.has(key));
  if (unknown) throw new EstimateInputError(`Unsupported home detail: ${unknown}`);

  const preset = cfg.fullHome.presets.find((item) => item.label.startsWith(`${paintingPackage.bhk} BHK`));
  const defaultArea = paintingPackage.furnishing === 'exterior' ? 1000 : (preset?.area || 600);
  const areaLabel = paintingPackage.furnishing === 'exterior' ? 'Built-up area' : 'Carpet area';
  return {
    carpetArea: Math.round(boundedNumber(extras.carpetArea, 'extras.carpetArea', 200, 20000, defaultArea)),
    bedrooms: Math.round(boundedNumber(extras.bedrooms, 'extras.bedrooms', 0, 20, paintingPackage.bhk)),
    bathrooms: Math.round(boundedNumber(extras.bathrooms, 'extras.bathrooms', 0, 20, Math.max(1, paintingPackage.bhk))),
    areaLabel,
  };
}

function getAddonQuantities(rawAddons) {
  const addons = rawAddons === undefined ? {} : rawAddons;
  if (!isRecord(addons)) throw new EstimateInputError('addons must be an object keyed by add-on id');

  const quantities = {};
  for (const addon of cfg.addons) {
    quantities[addon.id] = Math.round(boundedNumber(addons[addon.id], `addons.${addon.id}`, 0, 50, 0));
  }
  return quantities;
}

function calculatePaintingEstimate({ paintingPackage, paintType, damageId, addons, extras }) {
  if (!paintingPackage || !paintingPackage.prices) throw new Error('Painting package price data is unavailable');
  if (!paintType || !paintType.key) throw new EstimateInputError('Choose a valid paint type');
  if (!Object.prototype.hasOwnProperty.call(paintingPackage.prices, paintType.key)) {
    throw new EstimateInputError('This package does not have a price for the selected paint type');
  }

  const paintPrice = Number(paintingPackage.prices[paintType.key]);
  if (!Number.isFinite(paintPrice) || paintPrice < 0) throw new Error('Painting package contains an invalid paint price');

  const selectedDamageId = damageId === undefined ? 'none' : damageId;
  if (typeof selectedDamageId !== 'string') throw new EstimateInputError('damage must be a valid damage id');
  const damage = cfg.damage.find((item) => item.id === selectedDamageId);
  if (!damage) throw new EstimateInputError('Choose a valid damage or seepage option');

  const homeDetails = getHomeDetails(extras, paintingPackage);
  const addonQuantities = getAddonQuantities(addons);
  const exterior = paintingPackage.furnishing === 'exterior';
  const areaFactor = exterior ? cfg.fullHome.exteriorFactor : cfg.fullHome.interiorFactor;
  const paintableArea = Math.round(homeDetails.carpetArea * areaFactor);
  const lines = [
    {
      id: 'package',
      label: paintingPackage.name,
      detail: paintType.label,
      amount: paintPrice,
    },
  ];

  if (damage.perSqft > 0) {
    lines.push({
      id: 'damage',
      label: `Repair: ${damage.label}`,
      detail: `${paintableArea} sq ft × ₹${damage.perSqft}`,
      amount: Math.round(paintableArea * damage.perSqft),
    });
  }

  for (const addon of cfg.addons) {
    const quantity = addonQuantities[addon.id];
    if (quantity > 0) {
      lines.push({
        id: addon.id,
        label: addon.label,
        detail: `${quantity} × ₹${addon.price}`,
        amount: quantity * addon.price,
      });
    }
  }

  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  const gst = Math.round(subtotal * cfg.gstRate);
  return {
    lines,
    subtotal,
    gstRate: cfg.gstRate,
    gst,
    total: subtotal + gst,
    areaSqft: paintableArea,
    areaNote: `${homeDetails.carpetArea} sq ft ${exterior ? 'built-up area' : 'carpet area'} → ${paintableArea} sq ft paintable area`,
    homeDetails,
    selections: { damage: selectedDamageId, addons: addonQuantities },
  };
}

module.exports = { calculatePaintingEstimate, EstimateInputError };
