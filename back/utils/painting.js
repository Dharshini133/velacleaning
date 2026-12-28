// Pricing rules for "Painting & Upgrade" (INR). Edit rates here only; the UI reads them from /api/quote/config.
const cfg = {
  gstRate: 0.18,
  wallDeduction: 0.9, // doors/windows are ~10% of wall area
  paints: [
    { id: 'economy', label: 'Economy Emulsion', rate: 14, note: 'Good finish, budget friendly' },
    { id: 'premium', label: 'Premium Emulsion', rate: 19, note: 'Smooth finish, washable' },
    { id: 'luxury', label: 'Luxury Emulsion', rate: 26, note: 'Silk finish, stain resistant, long life' },
  ],
  exteriorMultiplier: 1.15,
  damage: [
    { id: 'none', label: 'No damage', perSqft: 0 },
    { id: 'cracks', label: 'Cracks / peeling paint', perSqft: 3, note: 'Putty and primer repair' },
    { id: 'seepage', label: 'Damp patches / seepage', perSqft: 7, note: 'Scraping, damp-proof primer' },
    { id: 'severe', label: 'Severe seepage', perSqft: 12, note: 'Full treatment before painting' },
  ],
  addons: [
    { id: 'grill', label: 'Balcony grill painting', price: 1200, unit: 'per grill' },
    { id: 'cabinet', label: 'Cabinet painting', price: 1800, unit: 'per cabinet' },
    { id: 'door', label: 'Door painting', price: 1500, unit: 'per door' },
  ],
  rooms: [
    { id: 'bedroom', label: 'Bedroom', l: 12, w: 12, h: 10 },
    { id: 'living', label: 'Living room', l: 15, w: 12, h: 10 },
    { id: 'dining', label: 'Dining room', l: 12, w: 10, h: 10 },
    { id: 'lobby', label: 'Lobby', l: 10, w: 8, h: 10 },
    { id: 'kitchen', label: 'Kitchen', l: 10, w: 8, h: 10 },
    { id: 'bathroom', label: 'Bathroom', l: 8, w: 6, h: 10 },
    { id: 'store', label: 'Store room', l: 8, w: 6, h: 10 },
    { id: 'terrace', label: 'Terrace (parapet walls)', l: 20, w: 15, h: 3.5 },
    { id: 'balcony', label: 'Balcony', l: 10, w: 5, h: 10 },
  ],
  waterproof: [
    { id: 'wall', label: 'Wall waterproofing', rate: 35 },
    { id: 'terrace', label: 'Terrace waterproofing', rate: 55 },
  ],
  fullHome: {
    types: [
      { id: 'unfurnished', label: 'Unfurnished full home painting' },
      { id: 'furnished', label: 'Furnished full home painting', extraPercent: 15, note: 'Includes furniture covering and shifting (+15%)' },
      { id: 'exterior', label: 'Exterior painting', note: 'Weather-proof paint, rate +15%' },
    ],
    interiorFactor: 3.2, // paintable sq ft per sq ft of carpet area (walls + ceiling)
    exteriorFactor: 1.5, // exterior wall sq ft per sq ft of built-up area
    presets: [{ label: '1 BHK', area: 600 }, { label: '2 BHK', area: 900 }, { label: '3 BHK', area: 1300 }, { label: '4 BHK', area: 1800 }],
  },
  polish: {
    items: [
      { id: 'door', label: 'Door', price: 1800, unit: 'per door' },
      { id: 'cabinet', label: 'Cabinet', price: 3000, unit: 'per cabinet' },
      { id: 'bed', label: 'Bed', price: 3500, unit: 'per bed' },
      { id: 'table', label: 'Table', price: 1800, unit: 'per table' },
      { id: 'chair', label: 'Chair', price: 600, unit: 'per chair' },
      { id: 'sofa', label: 'Sofa (wooden frame)', price: 3200, unit: 'per sofa' },
      { id: 'shelves', label: 'Shelves & partitions', rate: 85, unit: 'per sq ft', areaBased: true },
    ],
    shade: [
      { id: 'same', label: 'Same shade (re-polish)', multiplier: 1 },
      { id: 'change', label: 'Lighter / darker shade change', multiplier: 1.2 },
      { id: 'strip', label: 'Complete colour change (strip old finish)', multiplier: 1.35 },
    ],
    damage: [
      { id: 'none', label: 'No damage', multiplier: 1 },
      { id: 'wear', label: 'Wear and tear (sanding and repair)', multiplier: 1.15 },
    ],
  },
  tiles: {
    groups: [
      { id: 'bathroom', label: 'Bathroom', items: [
        { id: 'bath_full', label: 'Full bathroom tile grouting', price: 2800 },
        { id: 'bath_floor', label: 'Only floor', price: 1500 },
        { id: 'bath_walls', label: 'Only walls', price: 1800 },
        { id: 'toilet_base', label: 'Toilet base sealing', price: 400 },
        { id: 'basin', label: 'Wash basin sealing', price: 350 },
        { id: 'shower', label: 'Shower cubicle sealing', price: 900 },
        { id: 'bathtub', label: 'Bathtub sealing', price: 800 },
      ] },
      { id: 'kitchen', label: 'Kitchen', items: [
        { id: 'sink', label: 'Sink sealing', price: 350 },
        { id: 'slab', label: 'Slab sealing', price: 600 },
        { id: 'counter', label: 'Countertop grouting', price: 1200 },
        { id: 'kitchen_full', label: 'Full kitchen', price: 2500 },
      ] },
      { id: 'outdoor', label: 'Outdoor grouting', items: [
        { id: 'balcony', label: 'Balcony', price: 1400 },
        { id: 'washing', label: 'Washing area', price: 1000 },
        { id: 'terrace', label: 'Terrace', price: 3500 },
      ] },
    ],
    leak: { id: 'leak', label: 'Leak and gap sealing', rate: 55, unit: 'per running ft' },
  },
  minCharge: { walls: 1500, fullhome: 5000, polish: 800, tiles: 500 },
};

const num = (v, min, max, d) => { v = Number(v); return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d; };
const int = (v, min, max, d) => Math.round(num(v, min, max, d));
const money = (n) => Math.round(n);
class QuoteError extends Error { constructor(m) { super(m); this.status = 400; } }
const wallArea = (l, w, h) => 2 * (l + w) * h * cfg.wallDeduction;

// paint + damage + add-ons shared by the painting services
function paintLines(b, area, rateMultiplier, lines) {
  const paint = cfg.paints.find((p) => p.id === b.paint);
  if (!paint) throw new QuoteError('Choose the paint quality');
  const rate = paint.rate * rateMultiplier;
  const paintCost = money(area * rate);
  lines.push({ label: paint.label, detail: `${Math.round(area)} sq ft × ₹${rate.toFixed(rate % 1 ? 2 : 0)}`, amount: paintCost });
  const dmg = cfg.damage.find((d) => d.id === b.damage) || cfg.damage[0];
  if (dmg.perSqft) lines.push({ label: `Repair: ${dmg.label}`, detail: `${Math.round(area)} sq ft × ₹${dmg.perSqft}`, amount: money(area * dmg.perSqft) });
  for (const a of cfg.addons) {
    const q = int(b.addons?.[a.id], 0, 50, 0);
    if (q > 0) lines.push({ label: a.label, detail: `${q} × ₹${a.price}`, amount: q * a.price });
  }
  return paintCost;
}

function calcWalls(b, lines) {
  let area = 0; let note = '';
  if (b.mode === 'fewWalls') {
    const count = int(b.count, 1, 20, 1), width = num(b.width, 1, 100, 12), height = num(b.height, 6, 20, 10);
    area = count * width * height;
    note = `${count} wall${count > 1 ? 's' : ''} × ${width} ft × ${height} ft`;
  } else if (b.mode === 'oneRoom' || b.mode === 'multiRooms') {
    const list = b.mode === 'oneRoom' ? [b.room] : (Array.isArray(b.rooms) ? b.rooms : []);
    const valid = list.filter((r) => r && cfg.rooms.some((x) => x.id === r.id));
    if (b.mode === 'oneRoom' && valid.length !== 1) throw new QuoteError('Select a room');
    if (b.mode === 'multiRooms' && valid.length < 2) throw new QuoteError('Select two or more rooms');
    const parts = [];
    for (const r of valid) {
      const preset = cfg.rooms.find((x) => x.id === r.id);
      const l = num(r.l, 3, 60, preset.l), w = num(r.w, 3, 60, preset.w), h = num(r.h, 2, 20, preset.h);
      const a = wallArea(l, w, h) + (r.ceiling ? l * w : 0);
      area += a;
      parts.push(`${preset.label} ${Math.round(a)}`);
    }
    note = parts.join(', ') + ' sq ft';
  } else if (b.mode === 'waterproof') {
    const wp = cfg.waterproof.find((x) => x.id === b.wpType);
    if (!wp) throw new QuoteError('Choose wall or terrace waterproofing');
    const a = num(b.wpArea, 10, 5000, 0);
    if (a < 10) throw new QuoteError('Enter the area to be waterproofed');
    lines.push({ label: wp.label, detail: `${Math.round(a)} sq ft × ₹${wp.rate}`, amount: money(a * wp.rate) });
    return { area: a, note: `${Math.round(a)} sq ft` };
  } else throw new QuoteError('Choose what you want to paint');
  paintLines(b, area, 1, lines);
  return { area, note };
}

function calcFullHome(b, lines) {
  const type = cfg.fullHome.types.find((t) => t.id === b.type);
  if (!type) throw new QuoteError('Choose the type of painting');
  const input = num(b.area, 200, 20000, 0);
  if (input < 200) throw new QuoteError(type.id === 'exterior' ? 'Enter the built-up area (min 200 sq ft)' : 'Enter the carpet area (min 200 sq ft)');
  const exterior = type.id === 'exterior';
  const area = input * (exterior ? cfg.fullHome.exteriorFactor : cfg.fullHome.interiorFactor);
  const paintCost = paintLines(b, area, exterior ? cfg.exteriorMultiplier : 1, lines);
  if (type.extraPercent) lines.push({ label: 'Furniture covering and shifting', detail: `${type.extraPercent}% of painting cost`, amount: money(paintCost * type.extraPercent / 100) });
  return { area, note: `${input} sq ft ${exterior ? 'built-up' : 'carpet'} area → ${Math.round(area)} sq ft ${exterior ? 'exterior walls' : 'walls + ceiling'}` };
}

function calcPolish(b, lines) {
  const shade = cfg.polish.shade.find((s) => s.id === b.shade) || cfg.polish.shade[0];
  const dmg = cfg.polish.damage.find((d) => d.id === b.damage) || cfg.polish.damage[0];
  let base = 0; let any = false;
  for (const it of cfg.polish.items) {
    const sel = b.items?.[it.id];
    if (!sel || !sel.on) continue;
    any = true;
    if (it.areaBased) {
      const a = num(sel.area, 1, 2000, 0);
      if (a < 1) throw new QuoteError('Enter the area for shelves and partitions');
      const amt = money(a * it.rate); base += amt;
      lines.push({ label: it.label, detail: `${Math.round(a)} sq ft × ₹${it.rate}`, amount: amt });
    } else {
      const q = int(sel.qty, 1, 50, 1); const amt = q * it.price; base += amt;
      lines.push({ label: it.label, detail: `${q} × ₹${it.price}`, amount: amt });
    }
  }
  if (!any) throw new QuoteError('Select at least one item to polish');
  if (shade.multiplier > 1) lines.push({ label: shade.label, detail: `+${Math.round((shade.multiplier - 1) * 100)}%`, amount: money(base * (shade.multiplier - 1)) });
  if (dmg.multiplier > 1) lines.push({ label: dmg.label, detail: `+${Math.round((dmg.multiplier - 1) * 100)}%`, amount: money(base * (dmg.multiplier - 1)) });
  return { area: null, note: '' };
}

function calcTiles(b, lines) {
  let any = false;
  for (const g of cfg.tiles.groups) for (const it of g.items) {
    if (b.sel?.[it.id]) { any = true; lines.push({ label: `${g.label}: ${it.label}`, detail: '', amount: it.price }); }
  }
  if (b.sel?.[cfg.tiles.leak.id]) {
    const ft = num(b.leakFeet, 1, 1000, 0);
    if (ft < 1) throw new QuoteError('Enter the running feet for leak and gap sealing');
    any = true;
    lines.push({ label: cfg.tiles.leak.label, detail: `${Math.round(ft)} ft × ₹${cfg.tiles.leak.rate}`, amount: money(ft * cfg.tiles.leak.rate) });
  }
  if (!any) throw new QuoteError('Select at least one service');
  return { area: null, note: '' };
}

function calculate(body) {
  const service = body?.service;
  const fn = { walls: calcWalls, fullhome: calcFullHome, polish: calcPolish, tiles: calcTiles }[service];
  if (!fn) throw new QuoteError('Unknown service');
  const lines = [];
  const { area, note } = fn(body, lines);
  let subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const min = cfg.minCharge[service];
  let minChargeApplied = false;
  if (subtotal < min) { lines.push({ label: 'Minimum visit charge adjustment', detail: '', amount: min - subtotal }); subtotal = min; minChargeApplied = true; }
  const gst = money(subtotal * cfg.gstRate);
  return { lines, areaSqft: area ? Math.round(area) : null, areaNote: note, subtotal, minChargeApplied, gst, gstRate: cfg.gstRate, total: subtotal + gst };
}

module.exports = { cfg, calculate, QuoteError };