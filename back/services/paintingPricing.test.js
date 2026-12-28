const test = require('node:test');
const assert = require('node:assert/strict');
const { calculatePaintingEstimate, EstimateInputError } = require('./paintingPricing');

const packageRecord = {
  name: 'Furnished 1 BHK Painting',
  furnishing: 'furnished',
  bhk: 1,
  prices: { economy: 8999, premium: 11999, luxury: 15999, superLuxury: 19999 },
};
const paintType = { key: 'economy', label: 'Economy non-washable' };

test('calculates package base price and GST on the server', () => {
  const estimate = calculatePaintingEstimate({
    paintingPackage: packageRecord,
    paintType,
    damageId: 'none',
  });
  assert.equal(estimate.subtotal, 8999);
  assert.equal(estimate.gst, 1620);
  assert.equal(estimate.total, 10619);
});

test('supports the case-sensitive superLuxury package price key', () => {
  const estimate = calculatePaintingEstimate({
    paintingPackage: packageRecord,
    paintType: { key: 'superLuxury', label: 'Super Luxury fully washable' },
    damageId: 'none',
  });
  assert.equal(estimate.subtotal, 19999);
});

test('adds configured repair and add-on amounts and ignores unknown add-on ids', () => {
  const estimate = calculatePaintingEstimate({
    paintingPackage: { ...packageRecord, prices: { ...packageRecord.prices, economy: 10000 } },
    paintType,
    damageId: 'cracks',
    addons: { grill: 2, door: 2, unknown: 50 },
  });
  assert.equal(estimate.lines.find((line) => line.id === 'damage').amount, 5760);
  assert.equal(estimate.lines.find((line) => line.id === 'grill').amount, 2400);
  assert.equal(estimate.lines.find((line) => line.id === 'door').amount, 3000);
  assert.equal(estimate.subtotal, 21160);
  assert.equal(estimate.gst, 3809);
  assert.equal(estimate.total, 24969);
});

test('clamps carpet area and add-on quantities to supported limits', () => {
  const estimate = calculatePaintingEstimate({
    paintingPackage: packageRecord,
    paintType,
    damageId: 'severe',
    addons: { door: 75 },
    extras: { carpetArea: 25000, bedrooms: 30, bathrooms: 2 },
  });
  assert.equal(estimate.homeDetails.carpetArea, 20000);
  assert.equal(estimate.homeDetails.bedrooms, 20);
  assert.equal(estimate.selections.addons.door, 50);
  assert.equal(estimate.areaSqft, 64000);
});

test('returns clear errors for unsupported damage and home details', () => {
  assert.throws(
    () => calculatePaintingEstimate({ paintingPackage: packageRecord, paintType, damageId: 'unknown' }),
    (error) => error instanceof EstimateInputError && error.status === 400
  );
  assert.throws(
    () => calculatePaintingEstimate({ paintingPackage: packageRecord, paintType, extras: { rooms: 3 } }),
    /Unsupported home detail: rooms/
  );
});
