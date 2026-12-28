const kitchenConfig = {
  gstRate: 0.18,
  minCharge: 499,

  services: [
    { id: 'deep', label: 'Kitchen Deep Cleaning' },
    { id: 'chimney', label: 'Chimney Cleaning' },
    { id: 'stove', label: 'Stove / Hob Cleaning' },
    { id: 'cabinet', label: 'Cabinet Cleaning' },
    { id: 'sink', label: 'Sink Cleaning' },
    { id: 'floor', label: 'Kitchen Floor Cleaning' },
  ],

  deep: {
    sizes: [
      { id: 'small', label: 'Small', areaSqft: 60, basePrice: 1499 },
      { id: 'medium', label: 'Medium', areaSqft: 100, basePrice: 2299 },
      { id: 'large', label: 'Large', areaSqft: 150, basePrice: 2999 },
    ],
    types: [
      { id: 'modular', label: 'Modular', multiplier: 1.2 },
      { id: 'normal', label: 'Normal', multiplier: 1 },
    ],
    inclusions: [
      { id: 'cabinets', label: 'Cabinets (inside and outside)', price: 450 },
      { id: 'chimney', label: 'Chimney', price: 399 },
      { id: 'stove', label: 'Stove / Hob', price: 299 },
      { id: 'sink', label: 'Sink', price: 199 },
      { id: 'wallTiles', label: 'Wall tiles', price: 449 },
      { id: 'floor', label: 'Kitchen floor', price: 399 },
      { id: 'exhaust', label: 'Exhaust fan', price: 249 },
      { id: 'windows', label: 'Windows', price: 199 },
      { id: 'appliances', label: 'Appliances outside', price: 299 },
    ],
    conditions: [
      { id: 'light', label: 'Light grease', multiplier: 1 },
      { id: 'medium', label: 'Medium grease', multiplier: 1.15 },
      { id: 'heavy', label: 'Heavy grease', multiplier: 1.35 },
    ],
  },

  chimney: {
    types: [
      { id: 'normal', label: 'Normal', price: 799 },
      { id: 'autoclean', label: 'Auto-clean', price: 999 },
      { id: 'wall', label: 'Wall-mounted', price: 899 },
      { id: 'island', label: 'Island', price: 1499 },
    ],
    conditions: [
      { id: 'light', label: 'Light oil', multiplier: 1 },
      { id: 'heavy', label: 'Heavy oil', multiplier: 1.25 },
    ],
  },

  stove: {
    types: [
      { id: 'gas2', label: 'Gas stove - 2 burner', price: 299 },
      { id: 'gas3', label: 'Gas stove - 3 burner', price: 399 },
      { id: 'gas4', label: 'Gas stove - 4 burner', price: 499 },
      { id: 'glass', label: 'Glass top', price: 599 },
      { id: 'induction', label: 'Induction', price: 449 },
    ],
  },

  cabinet: {
    scopes: [
      { id: 'both', label: 'Inside + outside', multiplier: 1.35 },
      { id: 'outside', label: 'Outside only', multiplier: 1 },
    ],
    upperPrice: 120,
    lowerPrice: 180,
  },

  sink: {
    counts: [
      { id: 'single', label: 'Single sink', price: 399 },
      { id: 'double', label: 'Double sink', price: 699 },
    ],
    materials: [
      { id: 'steel', label: 'Stainless steel', multiplier: 1 },
      { id: 'granite', label: 'Granite', multiplier: 1.2 },
    ],
    unblockPrice: 349,
  },

  floor: {
    types: [
      { id: 'tile', label: 'Tile', rate: 12 },
      { id: 'vitrified', label: 'Vitrified', rate: 14 },
      { id: 'marble', label: 'Marble', rate: 18 },
      { id: 'granite', label: 'Granite', rate: 16 },
      { id: 'stone', label: 'Stone', rate: 15 },
    ],
    antiSlipPrice: 250,
  },

  addons: [
    { id: 'refrigerator', label: 'Refrigerator cleaning', price: 499 },
    { id: 'microwave', label: 'Microwave / Oven cleaning', price: 399 },
    { id: 'dishwasher', label: 'Dishwasher cleaning', price: 599 },
    { id: 'pestControl', label: 'Pest control spray', price: 699 },
    { id: 'chimneyFilter', label: 'Chimney filter replacement', price: 349 },
  ],
};

class KitchenEstimateError extends Error {
  constructor(message) {
    super(message);
    this.name = 'KitchenEstimateError';
    this.status = 400;
  }
}

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function boundedNumber(value, field, min, max, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new KitchenEstimateError(`${field} must be a valid number`);
  return Math.min(max, Math.max(min, parsed));
}

function requireOption(items, id, field) {
  if (typeof id !== 'string') throw new KitchenEstimateError(`Choose ${field}`);
  const found = items.find((item) => item.id === id);
  if (!found) throw new KitchenEstimateError(`Choose a valid ${field}`);
  return found;
}

function calculateDeep(selection, lines) {
  const size = requireOption(kitchenConfig.deep.sizes, selection.size, 'kitchen size');
  const type = requireOption(kitchenConfig.deep.types, selection.kitchenType, 'kitchen type');
  const condition = requireOption(kitchenConfig.deep.conditions, selection.condition, 'grease condition');
  const area = selection.areaSqft === undefined
    ? size.areaSqft
    : Math.round(boundedNumber(selection.areaSqft, 'areaSqft', 20, 1000, size.areaSqft));
  const base = Math.round(size.basePrice * type.multiplier);
  lines.push({ id: 'deepBase', label: `${size.label} ${type.label} kitchen`, detail: `${area} sq ft estimate area`, amount: base });

  if (!isRecord(selection.inclusions)) throw new KitchenEstimateError('inclusions must be an object');
  for (const item of kitchenConfig.deep.inclusions) {
    if (selection.inclusions[item.id] === true) {
      lines.push({ id: item.id, label: item.label, detail: 'Selected cleaning area', amount: item.price });
    }
  }

  if (condition.multiplier > 1) {
    const beforeSurcharge = lines.reduce((sum, line) => sum + line.amount, 0);
    const amount = Math.round(beforeSurcharge * (condition.multiplier - 1));
    lines.push({ id: 'greaseCondition', label: condition.label, detail: `+${Math.round((condition.multiplier - 1) * 100)}%`, amount });
  }
  return { area, hours: area < 80 ? 3 : area < 130 ? 4 : 6, teamSize: area < 130 ? 2 : 3 };
}

function calculateChimney(selection, lines) {
  const type = requireOption(kitchenConfig.chimney.types, selection.chimneyType, 'chimney type');
  const condition = requireOption(kitchenConfig.chimney.conditions, selection.condition, 'chimney condition');
  const quantity = Math.round(boundedNumber(selection.quantity, 'quantity', 1, 10, 1));
  const base = type.price * quantity;
  lines.push({ id: 'chimneyBase', label: type.label, detail: `${quantity} × ₹${type.price}`, amount: base });
  if (condition.multiplier > 1) {
    const amount = Math.round(base * (condition.multiplier - 1));
    lines.push({ id: 'chimneyCondition', label: condition.label, detail: `+${Math.round((condition.multiplier - 1) * 100)}%`, amount });
  }
  return { area: null, hours: quantity <= 2 ? 2 : 2 + quantity * 0.5, teamSize: 1 };
}

function calculateStove(selection, lines) {
  const type = requireOption(kitchenConfig.stove.types, selection.stoveType, 'stove or hob type');
  const quantity = Math.round(boundedNumber(selection.quantity, 'quantity', 1, 20, 1));
  lines.push({ id: 'stoveBase', label: type.label, detail: `${quantity} × ₹${type.price}`, amount: quantity * type.price });
  return { area: null, hours: Math.max(1, quantity * 0.75), teamSize: 1 };
}

function calculateCabinet(selection, lines) {
  const scope = requireOption(kitchenConfig.cabinet.scopes, selection.scope, 'cabinet cleaning scope');
  const upper = Math.round(boundedNumber(selection.upperCount, 'upperCount', 0, 50, 0));
  const lower = Math.round(boundedNumber(selection.lowerCount, 'lowerCount', 0, 50, 0));
  if (upper + lower < 1) throw new KitchenEstimateError('Enter at least one upper or lower cabinet');
  const base = upper * kitchenConfig.cabinet.upperPrice + lower * kitchenConfig.cabinet.lowerPrice;
  const amount = Math.round(base * scope.multiplier);
  lines.push({
    id: 'cabinetBase',
    label: scope.label,
    detail: `${upper} upper + ${lower} lower cabinets`,
    amount,
  });
  return { area: null, hours: upper + lower > 12 ? 5 : upper + lower > 6 ? 3 : 2, teamSize: 1 };
}

function calculateSink(selection, lines) {
  const count = requireOption(kitchenConfig.sink.counts, selection.sinkCount, 'sink count');
  const material = requireOption(kitchenConfig.sink.materials, selection.material, 'sink material');
  let amount = Math.round(count.price * material.multiplier);
  lines.push({ id: 'sinkBase', label: `${count.label} - ${material.label}`, detail: 'Sink cleaning', amount });
  if (selection.unblock === true) {
    lines.push({ id: 'sinkUnblock', label: 'Drain unblock', detail: 'Selected service', amount: kitchenConfig.sink.unblockPrice });
  }
  return { area: null, hours: selection.unblock === true ? 2 : 1.25, teamSize: 1 };
}

function calculateFloor(selection, lines) {
  const floorType = requireOption(kitchenConfig.floor.types, selection.floorType, 'floor type');
  const area = Math.round(boundedNumber(selection.areaSqft, 'areaSqft', 20, 5000, 20));
  if (area < 20) throw new KitchenEstimateError('Enter at least 20 sq ft');
  const amount = area * floorType.rate;
  lines.push({ id: 'floorBase', label: `${floorType.label} floor cleaning`, detail: `${area} sq ft × ₹${floorType.rate}`, amount });
  if (selection.antiSlip === true) {
    lines.push({ id: 'antiSlip', label: 'Anti-slip scrub', detail: 'Selected add-on', amount: kitchenConfig.floor.antiSlipPrice });
  }
  return { area, hours: area < 100 ? 2 : area < 300 ? 3 : 5, teamSize: area < 300 ? 1 : 2 };
}

function calculateKitchenEstimate(rawSelection) {
  if (!isRecord(rawSelection)) throw new KitchenEstimateError('Selection must be an object');
  const service = requireOption(kitchenConfig.services, rawSelection.service, 'kitchen cleaning service');
  const lines = [];

  let details;
  if (service.id === 'deep') details = calculateDeep(rawSelection, lines);
  else if (service.id === 'chimney') details = calculateChimney(rawSelection, lines);
  else if (service.id === 'stove') details = calculateStove(rawSelection, lines);
  else if (service.id === 'cabinet') details = calculateCabinet(rawSelection, lines);
  else if (service.id === 'sink') details = calculateSink(rawSelection, lines);
  else details = calculateFloor(rawSelection, lines);

  if (!isRecord(rawSelection.addons)) throw new KitchenEstimateError('addons must be an object');
  for (const addon of kitchenConfig.addons) {
    const value = rawSelection.addons[addon.id];
    if (value === true || (typeof value === 'number' && value > 0)) {
      const quantity = Math.round(boundedNumber(value === true ? 1 : value, `addons.${addon.id}`, 1, 5, 1));
      lines.push({
        id: addon.id,
        label: addon.label,
        detail: quantity > 1 ? `${quantity} × ₹${addon.price}` : 'Selected add-on',
        amount: quantity * addon.price,
      });
    }
  }

  let subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  let minimumChargeApplied = false;
  if (subtotal < kitchenConfig.minCharge) {
    lines.push({
      id: 'minimumCharge',
      label: 'Minimum visit charge adjustment',
      detail: '',
      amount: kitchenConfig.minCharge - subtotal,
    });
    subtotal = kitchenConfig.minCharge;
    minimumChargeApplied = true;
  }

  const gst = Math.round(subtotal * kitchenConfig.gstRate);
  return {
    lines,
    subtotal,
    gstRate: kitchenConfig.gstRate,
    gst,
    total: subtotal + gst,
    estimatedTimeHours: Math.ceil(details.hours * 10) / 10,
    teamSize: details.teamSize,
    areaSqft: details.area,
    minimumChargeApplied,
  };
}

module.exports = { kitchenConfig, calculateKitchenEstimate, KitchenEstimateError };
