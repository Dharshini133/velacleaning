const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateKitchenEstimate, KitchenEstimateError } = require('./kitchenPricing');

test('deep cleaning applies size, grease, inclusions and GST on the server', () => {
  const estimate = calculateKitchenEstimate({
    service: 'deep',
    size: 'medium',
    kitchenType: 'modular',
    condition: 'heavy',
    inclusions: { cabinets: true, chimney: true, sink: true },
    addons: {},
  });
  assert.equal(estimate.subtotal, 5139);
  assert.equal(estimate.gst, 925);
  assert.equal(estimate.total, 6064);
  assert.equal(estimate.teamSize, 2);
  assert.equal(estimate.estimatedTimeHours, 4);
});

test('clamps quantities and calculates stove cleaning', () => {
  const estimate = calculateKitchenEstimate({
    service: 'stove',
    stoveType: 'gas4',
    quantity: 100,
    addons: { dishwasher: true },
  });
  assert.equal(estimate.lines.find((line) => line.id === 'stoveBase').amount, 9980);
  assert.equal(estimate.lines.find((line) => line.id === 'dishwasher').amount, 599);
  assert.equal(estimate.subtotal, 10579);
});

test('calculates cabinet upper and lower cleaning', () => {
  const estimate = calculateKitchenEstimate({
    service: 'cabinet',
    scope: 'both',
    upperCount: 6,
    lowerCount: 4,
    addons: {},
  });
  assert.equal(estimate.lines.find((line) => line.id === 'cabinetBase').amount, 1944);
});

test('clamps kitchen and floor areas and validates minimum charge', () => {
  const estimate = calculateKitchenEstimate({
    service: 'floor',
    floorType: 'marble',
    areaSqft: 1,
    antiSlip: true,
    addons: {},
  });
  assert.equal(estimate.lines.find((line) => line.id === 'floorBase').amount, 360);
  assert.equal(estimate.lines.find((line) => line.id === 'antiSlip').amount, 250);
  assert.equal(estimate.minimumChargeApplied, false);
  assert.equal(estimate.subtotal, 610);
});

test('applies the minimum visit charge when a small stove job is below minimum', () => {
  const estimate = calculateKitchenEstimate({
    service: 'stove',
    stoveType: 'gas2',
    quantity: 1,
    addons: {},
  });
  assert.equal(estimate.minimumChargeApplied, true);
  assert.equal(estimate.subtotal, 499);
  assert.equal(estimate.gst, 90);
  assert.equal(estimate.total, 589);
});

test('ignores browser-supplied prices and rejects invalid options', () => {
  assert.throws(
    () => calculateKitchenEstimate({
      service: 'sink',
      sinkCount: 'invalid',
      material: 'steel',
      addons: {},
      total: 1,
      subtotal: 1,
    }),
    (error) => error instanceof KitchenEstimateError && error.status === 400
  );
});
