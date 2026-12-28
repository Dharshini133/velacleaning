const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateBathroomEstimate, BathroomEstimateError } = require('./bathroomPricing');

test('deep cleaning applies quantity, type, inclusions and condition', () => {
  const estimate = calculateBathroomEstimate({
    service: 'deep',
    quantity: 2,
    size: 'medium',
    bathroomType: 'western',
    condition: 'heavy',
    inclusions: { floor: true, toilet: true, basin: true },
    addons: {},
  });
  assert.equal(estimate.lines.find((line) => line.id === 'multiBathroomDiscount').amount, -237);
  assert.equal(estimate.subtotal, 4767);
  assert.equal(estimate.gst, 858);
  assert.equal(estimate.total, 5625);
  assert.equal(estimate.teamSize, 2);
});

test('clamps quantities and calculates toilet cleaning', () => {
  const estimate = calculateBathroomEstimate({
    service: 'toilet',
    toiletType: 'western',
    quantity: 100,
    condition: 'heavy',
    descaling: true,
    addons: { mirrorGlass: true },
  });
  assert.equal(estimate.lines.find((line) => line.id === 'toiletBase').amount, 5980);
  assert.equal(estimate.lines.find((line) => line.id === 'descaling').amount, 4980);
  assert.equal(estimate.lines.find((line) => line.id === 'mirrorGlass').amount, 249);
});

test('calculates tile floor and wall areas with grout cleaning', () => {
  const estimate = calculateBathroomEstimate({
    service: 'tile',
    tileType: 'marble',
    floorAreaSqft: 80,
    wallAreaSqft: 120,
    groutCleaning: true,
    addons: {},
  });
  assert.equal(estimate.lines.find((line) => line.id === 'tileBase').amount, 3600);
  assert.equal(estimate.lines.find((line) => line.id === 'groutCleaning').amount, 800);
  assert.equal(estimate.subtotal, 4400);
});

test('clamps tile area and requires at least 20 sq ft', () => {
  assert.throws(
    () => calculateBathroomEstimate({
      service: 'tile',
      tileType: 'ceramic',
      floorAreaSqft: 0,
      wallAreaSqft: 5,
      addons: {},
    }),
    (error) => error instanceof BathroomEstimateError && error.status === 400
  );
});

test('sanitization applies anti-treatment and combo discount', () => {
  const estimate = calculateBathroomEstimate({
    service: 'sanitization',
    bathroomCount: 3,
    method: 'fogging',
    antiBacterialAndFungal: true,
    deepCleanCombo: true,
    addons: { deodorizing: true },
  });
  assert.equal(estimate.lines.find((line) => line.id === 'antiBacterialFungal').amount, 747);
  assert.equal(estimate.lines.find((line) => line.id === 'deepCleanCombo').amount, -344);
  assert.equal(estimate.minimumChargeApplied, false);
  assert.equal(estimate.teamSize, 2);
});

test('applies minimum charge and rejects invalid options', () => {
  const estimate = calculateBathroomEstimate({
    service: 'basin',
    basinType: 'pedestal',
    quantity: 1,
    addons: {},
  });
  assert.equal(estimate.minimumChargeApplied, true);
  assert.equal(estimate.subtotal, 499);
  assert.equal(estimate.gst, 90);
  assert.equal(estimate.total, 589);

  assert.throws(
    () => calculateBathroomEstimate({
      service: 'basin',
      basinType: 'invalid',
      quantity: 1,
      addons: {},
      total: 1,
      subtotal: 1,
    }),
    (error) => error instanceof BathroomEstimateError && error.status === 400
  );
});
