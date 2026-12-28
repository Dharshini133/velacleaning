const bathroomConfig = {
  gstRate: 0.18,
  minCharge: 499,
  services: [
    { id: 'deep', label: 'Bathroom Deep Cleaning' },
    { id: 'toilet', label: 'Toilet Cleaning' },
    { id: 'tile', label: 'Tile Cleaning' },
    { id: 'shower', label: 'Shower Cleaning' },
    { id: 'basin', label: 'Wash Basin Cleaning' },
    { id: 'sanitization', label: 'Bathroom Sanitization' },
  ],
  deep: {
    sizes: [
      { id: 'small', label: 'Small', areaSqft: 45, basePrice: 799 },
      { id: 'medium', label: 'Medium', areaSqft: 70, basePrice: 1099 },
      { id: 'large', label: 'Large', areaSqft: 100, basePrice: 1499 },
    ],
    types: [
      { id: 'attached', label: 'Attached bathroom', multiplier: 1 },
      { id: 'common', label: 'Common bathroom', multiplier: 0.95 },
      { id: 'western', label: 'Western commode', multiplier: 1.08 },
      { id: 'indian', label: 'Indian toilet', multiplier: 1.12 },
    ],
    inclusions: [
      { id: 'floor', label: 'Floor', price: 249 },
      { id: 'wallTiles', label: 'Wall tiles', price: 299 },
      { id: 'toilet', label: 'Toilet / commode', price: 249 },
      { id: 'basin', label: 'Wash basin', price: 199 },
      { id: 'shower', label: 'Shower area', price: 249 },
      { id: 'bathtub', label: 'Bathtub', price: 499 },
      { id: 'glassMirror', label: 'Glass and mirror', price: 249 },
      { id: 'exhaust', label: 'Exhaust fan', price: 199 },
      { id: 'ceiling', label: 'Ceiling', price: 199 },
      { id: 'taps', label: 'Taps and fittings', price: 199 },
    ],
    conditions: [
      { id: 'light', label: 'Light stains', multiplier: 1 },
      { id: 'medium', label: 'Medium stains / soap scum', multiplier: 1.15 },
      { id: 'heavy', label: 'Heavy fungus / hard-water stains', multiplier: 1.35 },
    ],
  },
  toilet: {
    types: [
      { id: 'western', label: 'Western toilet', price: 299 },
      { id: 'indian', label: 'Indian toilet', price: 349 },
    ],
    conditions: [
      { id: 'light', label: 'Light stains', multiplier: 1 },
      { id: 'heavy', label: 'Heavy stains', multiplier: 1.25 },
    ],
    descalingPrice: 249,
  },
  tile: {
    types: [
      { id: 'ceramic', label: 'Ceramic', rate: 10 },
      { id: 'vitrified', label: 'Vitrified', rate: 12 },
      { id: 'marble', label: 'Marble', rate: 18 },
      { id: 'stone', label: 'Stone', rate: 15 },
    ],
    groutPricePerSqft: 4,
  },
  shower: {
    types: [
      { id: 'glassCubicle', label: 'Glass cubicle', price: 499 },
      { id: 'open', label: 'Open shower', price: 399 },
      { id: 'bathtub', label: 'Bathtub area', price: 599 },
    ],
    hardWaterPrice: 249,
  },
  basin: {
    types: [
      { id: 'pedestal', label: 'Pedestal basin', price: 249 },
      { id: 'counter', label: 'Counter-top basin', price: 349 },
      { id: 'wall', label: 'Wall-hung basin', price: 299 },
    ],
    tapDrainPrice: 199,
  },
  sanitization: {
    methods: [
      { id: 'spray', label: 'Spray', price: 599 },
      { id: 'fogging', label: 'Fogging', price: 899 },
    ],
    antiPrice: 249,
    deepComboDiscountPercent: 10,
  },
  multiBathroomDiscount: {
    secondPercent: 10,
    thirdAndMorePercent: 15,
  },
  addons: [
    { id: 'mirrorGlass', label: 'Mirror and glass polish', price: 249 },
    { id: 'exhaust', label: 'Exhaust fan cleaning', price: 199 },
    { id: 'geyser', label: 'Geyser exterior cleaning', price: 299 },
    { id: 'drain', label: 'Drain unblocking', price: 349 },
    { id: 'antiSlip', label: 'Anti-slip floor treatment', price: 299 },
    { id: 'groutReseal', label: 'Grout re-sealing', price: 499 },
    { id: 'deodorizing', label: 'Air freshener / deodorizing', price: 199 },
  ],
};

class BathroomEstimateError extends Error {
  constructor(message) {
    super(message);
    this.name = 'BathroomEstimateError';
    this.status = 400;
  }
}

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function boundedNumber(value, field, min, max, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new BathroomEstimateError(`${field} must be a valid number`);
  return Math.min(max, Math.max(min, parsed));
}

function requireOption(items, id, field) {
  if (typeof id !== 'string') throw new BathroomEstimateError(`Choose ${field}`);
  const found = items.find((item) => item.id === id);
  if (!found) throw new BathroomEstimateError(`Choose a valid ${field}`);
  return found;
}

function getBathroomCount(selection) {
  return Math.round(boundedNumber(selection.quantity ?? selection.bathroomCount, 'quantity', 1, 6, 1));
}

function applyMultiBathroomDiscount(lines, baseAmount, quantity) {
  let percent = 0;
  if (quantity >= 3) percent = bathroomConfig.multiBathroomDiscount.thirdAndMorePercent;
  else if (quantity === 2) percent = bathroomConfig.multiBathroomDiscount.secondPercent;
  if (percent > 0) {
    const amount = Math.round(baseAmount * percent / 100);
    lines.push({ id: 'multiBathroomDiscount', label: `${percent}% multi-bathroom discount`, detail: `${quantity} bathrooms`, amount: -amount });
  }
  return percent;
}

function calculateDeep(selection, lines) {
  const quantity = getBathroomCount(selection);
  const size = requireOption(bathroomConfig.deep.sizes, selection.size, 'bathroom size');
  const type = requireOption(bathroomConfig.deep.types, selection.bathroomType, 'bathroom type');
  const condition = requireOption(bathroomConfig.deep.conditions, selection.condition, 'cleaning condition');
  const basePerBathroom = Math.round(size.basePrice * type.multiplier);
  const baseAmount = basePerBathroom * quantity;
  lines.push({
    id: 'deepBase',
    label: `${quantity} ${size.label.toLowerCase()} bathroom${quantity > 1 ? 's' : ''}`,
    detail: `${quantity} × ₹${basePerBathroom}`,
    amount: baseAmount,
  });

  applyMultiBathroomDiscount(lines, baseAmount, quantity);

  if (!isRecord(selection.inclusions)) throw new BathroomEstimateError('inclusions must be an object');
  for (const item of bathroomConfig.deep.inclusions) {
    if (selection.inclusions[item.id] === true) {
      lines.push({
        id: item.id,
        label: item.label,
        detail: quantity > 1 ? `${quantity} bathrooms` : 'Selected area',
        amount: item.price * quantity,
      });
    }
  }

  const beforeCondition = lines.reduce((sum, line) => sum + line.amount, 0);
  if (condition.multiplier > 1) {
    const amount = Math.round(beforeCondition * (condition.multiplier - 1));
    lines.push({
      id: 'deepCondition',
      label: condition.label,
      detail: `+${Math.round((condition.multiplier - 1) * 100)}%`,
      amount,
    });
  }
  return {
    area: quantity * size.areaSqft,
    hours: quantity * (size.id === 'large' ? 3 : size.id === 'medium' ? 2.5 : 2),
    teamSize: quantity > 2 ? 3 : quantity > 1 ? 2 : 1,
  };
}

function calculateToilet(selection, lines) {
  const type = requireOption(bathroomConfig.toilet.types, selection.toiletType, 'toilet type');
  const condition = requireOption(bathroomConfig.toilet.conditions, selection.condition, 'toilet condition');
  const quantity = Math.round(boundedNumber(selection.quantity, 'quantity', 1, 20, 1));
  const base = type.price * quantity;
  lines.push({ id: 'toiletBase', label: type.label, detail: `${quantity} × ₹${type.price}`, amount: base });
  if (condition.multiplier > 1) {
    lines.push({
      id: 'toiletCondition',
      label: condition.label,
      detail: `+${Math.round((condition.multiplier - 1) * 100)}%`,
      amount: Math.round(base * (condition.multiplier - 1)),
    });
  }
  if (selection.descaling === true) {
    lines.push({ id: 'descaling', label: 'Descaling', detail: `${quantity} toilets`, amount: bathroomConfig.toilet.descalingPrice * quantity });
  }
  return { area: null, hours: Math.max(1, quantity * 0.75), teamSize: 1 };
}

function calculateTile(selection, lines) {
  const type = requireOption(bathroomConfig.tile.types, selection.tileType, 'tile type');
  const floorArea = Math.round(boundedNumber(selection.floorAreaSqft, 'floorAreaSqft', 0, 5000, 0));
  const wallArea = Math.round(boundedNumber(selection.wallAreaSqft, 'wallAreaSqft', 0, 5000, 0));
  if (floorArea + wallArea < 20) throw new BathroomEstimateError('Enter at least 20 sq ft of floor or wall tile area');
  const areaAmount = (floorArea + wallArea) * type.rate;
  lines.push({
    id: 'tileBase',
    label: `${type.label} tile cleaning`,
    detail: `${floorArea} floor + ${wallArea} wall sq ft × ₹${type.rate}`,
    amount: areaAmount,
  });
  if (selection.groutCleaning === true) {
    lines.push({
      id: 'groutCleaning',
      label: 'Grout line cleaning',
      detail: `${floorArea + wallArea} sq ft × ₹${bathroomConfig.tile.groutPricePerSqft}`,
      amount: (floorArea + wallArea) * bathroomConfig.tile.groutPricePerSqft,
    });
  }
  const area = floorArea + wallArea;
  return { area, hours: area < 100 ? 2 : area < 300 ? 3 : 5, teamSize: area < 300 ? 1 : 2 };
}

function calculateShower(selection, lines) {
  const type = requireOption(bathroomConfig.shower.types, selection.showerType, 'shower type');
  const quantity = Math.round(boundedNumber(selection.quantity, 'quantity', 1, 20, 1));
  const base = type.price * quantity;
  lines.push({ id: 'showerBase', label: type.label, detail: `${quantity} × ₹${type.price}`, amount: base });
  if (selection.hardWaterRemoval === true) {
    lines.push({
      id: 'hardWaterRemoval',
      label: 'Hard-water stain removal',
      detail: `${quantity} areas`,
      amount: bathroomConfig.shower.hardWaterPrice * quantity,
    });
  }
  return { area: null, hours: Math.max(1.5, quantity * 1), teamSize: 1 };
}

function calculateBasin(selection, lines) {
  const type = requireOption(bathroomConfig.basin.types, selection.basinType, 'basin type');
  const quantity = Math.round(boundedNumber(selection.quantity, 'quantity', 1, 20, 1));
  const base = type.price * quantity;
  lines.push({ id: 'basinBase', label: type.label, detail: `${quantity} × ₹${type.price}`, amount: base });
  if (selection.tapDrainCleaning === true) {
    lines.push({
      id: 'tapDrainCleaning',
      label: 'Tap and drain cleaning',
      detail: `${quantity} basins`,
      amount: bathroomConfig.basin.tapDrainPrice * quantity,
    });
  }
  return { area: null, hours: Math.max(1, quantity * 0.5), teamSize: 1 };
}

function calculateSanitization(selection, lines) {
  const quantity = getBathroomCount(selection);
  const method = requireOption(bathroomConfig.sanitization.methods, selection.method, 'sanitization method');
  const base = method.price * quantity;
  lines.push({ id: 'sanitizationBase', label: method.label, detail: `${quantity} × ₹${method.price}`, amount: base });
  if (selection.antiBacterialAndFungal === true) {
    lines.push({
      id: 'antiBacterialFungal',
      label: 'Anti-bacterial and anti-fungal treatment',
      detail: `${quantity} bathrooms`,
      amount: bathroomConfig.sanitization.antiPrice * quantity,
    });
  }
  if (selection.deepCleanCombo === true) {
    const beforeDiscount = lines.reduce((sum, line) => sum + line.amount, 0);
    const discount = Math.round(beforeDiscount * bathroomConfig.sanitization.deepComboDiscountPercent / 100);
    lines.push({
      id: 'deepCleanCombo',
      label: 'Deep-clean combo discount',
      detail: `-${bathroomConfig.sanitization.deepComboDiscountPercent}%`,
      amount: -discount,
    });
  }
  applyMultiBathroomDiscount(lines, base, quantity);
  return { area: null, hours: quantity * (selection.method === 'fogging' ? 1.5 : 1), teamSize: quantity > 2 ? 2 : 1 };
}

function calculateBathroomEstimate(rawSelection) {
  if (!isRecord(rawSelection)) throw new BathroomEstimateError('Selection must be an object');
  const service = requireOption(bathroomConfig.services, rawSelection.service, 'bathroom cleaning service');
  const lines = [];

  let details;
  if (service.id === 'deep') details = calculateDeep(rawSelection, lines);
  else if (service.id === 'toilet') details = calculateToilet(rawSelection, lines);
  else if (service.id === 'tile') details = calculateTile(rawSelection, lines);
  else if (service.id === 'shower') details = calculateShower(rawSelection, lines);
  else if (service.id === 'basin') details = calculateBasin(rawSelection, lines);
  else details = calculateSanitization(rawSelection, lines);

  if (!isRecord(rawSelection.addons)) throw new BathroomEstimateError('addons must be an object');
  for (const addon of bathroomConfig.addons) {
    const value = rawSelection.addons[addon.id];
    if (value === true) {
      lines.push({ id: addon.id, label: addon.label, detail: 'Selected add-on', amount: addon.price });
    } else if (typeof value === 'number' && value > 0) {
      const quantity = Math.round(boundedNumber(value, `addons.${addon.id}`, 1, 10, 1));
      lines.push({
        id: addon.id,
        label: addon.label,
        detail: `${quantity} × ₹${addon.price}`,
        amount: quantity * addon.price,
      });
    }
  }

  let subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  let minimumChargeApplied = false;
  if (subtotal < bathroomConfig.minCharge) {
    lines.push({
      id: 'minimumCharge',
      label: 'Minimum visit charge adjustment',
      detail: '',
      amount: bathroomConfig.minCharge - subtotal,
    });
    subtotal = bathroomConfig.minCharge;
    minimumChargeApplied = true;
  }

  const gst = Math.round(subtotal * bathroomConfig.gstRate);
  return {
    lines,
    subtotal,
    gstRate: bathroomConfig.gstRate,
    gst,
    total: subtotal + gst,
    estimatedTimeHours: Math.ceil(details.hours * 10) / 10,
    teamSize: details.teamSize,
    areaSqft: details.area,
    minimumChargeApplied,
  };
}

module.exports = { bathroomConfig, calculateBathroomEstimate, BathroomEstimateError };
