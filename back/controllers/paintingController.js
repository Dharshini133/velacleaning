const mongoose = require('mongoose');
const PaintingPackage = require('../models/PaintingPackage');
const PaintType = require('../models/PaintType');
const { calculatePaintingEstimate } = require('../services/paintingPricing');

const categories = [
  'furnished-1bhk', 'furnished-2bhk', 'furnished-3bhk', 'furnished-4bhk',
  'unfurnished-1bhk', 'unfurnished-2bhk', 'unfurnished-3bhk', 'unfurnished-4bhk',
  'exterior',
];
const priceKeys = ['economy', 'premium', 'luxury', 'superLuxury'];
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function inputError(message) {
  const error = new Error(message);
  error.status = 400;
  throw error;
}

function text(value, field, max, required = false) {
  if (value === undefined || value === null) {
    if (required) inputError(`${field} is required`);
    return '';
  }
  if (typeof value !== 'string') inputError(`${field} must be text`);
  const result = value.trim();
  if (required && !result) inputError(`${field} is required`);
  if (result.length > max) inputError(`${field} cannot exceed ${max} characters`);
  return result;
}

function numeric(value, field, min, max, fallback) {
  if (value === undefined || value === null || value === '') {
    if (fallback !== undefined) return fallback;
    inputError(`${field} is required`);
  }
  const result = Number(value);
  if (!Number.isFinite(result)) inputError(`${field} must be a valid number`);
  return Math.min(max, Math.max(min, result));
}

function imageUrl(value) {
  const image = text(value, 'image', 2048);
  if (image && !/^https?:\/\/\S+$/i.test(image)) inputError('image must be an http(s) URL');
  return image;
}

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function packagePayload(body, existing) {
  if (!isRecord(body)) inputError('Request body must be an object');

  const name = text(body.name, 'name', 100, true);
  const category = text(body.category, 'category', 40, true);
  const furnishing = text(body.furnishing, 'furnishing', 20, true);
  if (!categories.includes(category)) inputError('category is not supported');
  if (!['furnished', 'unfurnished', 'exterior'].includes(furnishing)) inputError('furnishing is not supported');

  const bhk = Math.round(numeric(body.bhk, 'bhk', 0, 4));
  if (category === 'exterior') {
    if (furnishing !== 'exterior' || bhk !== 0) inputError('Exterior packages must use furnishing "exterior" and bhk 0');
  } else {
    const match = category.match(/^(furnished|unfurnished)-([1-4])bhk$/);
    if (!match || furnishing !== match[1] || bhk !== Number(match[2])) {
      inputError('category, furnishing, and bhk must describe the same package');
    }
  }

  if (!Array.isArray(body.includes) || body.includes.length < 1 || body.includes.length > 10) {
    inputError('includes must contain between 1 and 10 bullet points');
  }
  const includes = body.includes.map((item, index) => text(item, `includes[${index}]`, 200, true));

  if (!isRecord(body.prices)) inputError('prices must include economy, premium, luxury, and superLuxury');
  const prices = {};
  for (const key of priceKeys) prices[key] = Math.round(numeric(body.prices[key], `prices.${key}`, 0, 10000000));

  const active = body.isActive === undefined ? (existing ? existing.isActive : true) : body.isActive;
  if (typeof active !== 'boolean') inputError('isActive must be a boolean');
  const slugInput = text(body.slug, 'slug', 120) || (existing && existing.slug) || slugify(name);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slugInput)) inputError('slug may contain lowercase letters, numbers, and hyphens');

  return {
    name,
    slug: slugInput,
    category,
    furnishing,
    bhk,
    description: text(body.description, 'description', 500),
    includes,
    image: imageUrl(body.image),
    durationHours: numeric(body.durationHours, 'durationHours', 0.5, 240),
    isActive: active,
    prices,
  };
}

function paintTypePayload(body) {
  if (!isRecord(body)) inputError('Request body must be an object');
  const updates = {};
  if (body.label !== undefined) updates.label = text(body.label, 'label', 100, true);
  if (body.finish !== undefined) updates.finish = text(body.finish, 'finish', 80, true);
  if (body.washability !== undefined) updates.washability = text(body.washability, 'washability', 80, true);
  if (body.image !== undefined) updates.image = imageUrl(body.image);
  if (body.sortOrder !== undefined) updates.sortOrder = Math.round(numeric(body.sortOrder, 'sortOrder', 0, 10000));
  if (body.isActive !== undefined) {
    if (typeof body.isActive !== 'boolean') inputError('isActive must be a boolean');
    updates.isActive = body.isActive;
  }
  if (Object.keys(updates).length === 0) inputError('Provide at least one editable paint-type field');
  return updates;
}

function validId(id) {
  return mongoose.isValidObjectId(id);
}

exports.listPackages = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.category) {
      if (!categories.includes(req.query.category)) return res.status(400).json({ message: 'category is not supported' });
      filter.category = req.query.category;
    }
    const packages = await PaintingPackage.find(filter).sort({ category: 1, bhk: 1, name: 1 }).lean();
    const grouped = packages.reduce((groups, item) => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
      return groups;
    }, {});
    res.json({
      groups: Object.entries(grouped).map(([category, items]) => ({ category, packages: items })),
    });
  } catch (error) { next(error); }
};

exports.adminListPackages = async (req, res, next) => {
  try {
    const packages = await PaintingPackage.find().sort({ category: 1, bhk: 1, name: 1 }).lean();
    res.json({ packages });
  } catch (error) { next(error); }
};

exports.getPackage = async (req, res, next) => {
  try {
    const packageSlug = String(req.params.slug || '').trim().toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(packageSlug)) return res.status(400).json({ message: 'Invalid package slug' });
    const paintingPackage = await PaintingPackage.findOne({ slug: packageSlug, isActive: true }).lean();
    if (!paintingPackage) return res.status(404).json({ message: 'Painting package not found' });
    const paintTypes = await PaintType.find({ isActive: true }).sort({ sortOrder: 1, key: 1 }).lean();
    res.json({ package: paintingPackage, paintTypes });
  } catch (error) { next(error); }
};

exports.listPaintTypes = async (req, res, next) => {
  try {
    const paintTypes = await PaintType.find({ isActive: true }).sort({ sortOrder: 1, key: 1 }).lean();
    res.json({ paintTypes });
  } catch (error) { next(error); }
};

exports.adminListPaintTypes = async (req, res, next) => {
  try {
    const paintTypes = await PaintType.find().sort({ sortOrder: 1, key: 1 }).lean();
    res.json({ paintTypes });
  } catch (error) { next(error); }
};

exports.estimate = async (req, res, next) => {
  try {
    if (!isRecord(req.body)) return res.status(400).json({ message: 'Request body must be an object' });
    if (!validId(req.body.packageId)) return res.status(400).json({ message: 'packageId must be a valid id' });
    if (typeof req.body.paintType !== 'string' || !req.body.paintType.trim()) {
      return res.status(400).json({ message: 'paintType is required' });
    }

    const [paintingPackage, paintType] = await Promise.all([
      PaintingPackage.findOne({ _id: req.body.packageId, isActive: true }),
      PaintType.findOne({ key: req.body.paintType.trim(), isActive: true }),
    ]);
    if (!paintingPackage) return res.status(404).json({ message: 'Painting package not found' });
    if (!paintType) return res.status(400).json({ message: 'Selected paint type is unavailable' });

    const estimate = calculatePaintingEstimate({
      paintingPackage,
      paintType,
      damageId: req.body.damage,
      addons: req.body.addons,
      extras: req.body.extras,
    });
    res.json({
      estimate: {
        estimateId: new mongoose.Types.ObjectId().toString(),
        packageId: paintingPackage._id,
        packageName: paintingPackage.name,
        paintType: { key: paintType.key, label: paintType.label, finish: paintType.finish, washability: paintType.washability },
        ...estimate,
      },
    });
  } catch (error) { next(error); }
};

exports.createPackage = async (req, res, next) => {
  try {
    const paintingPackage = await PaintingPackage.create(packagePayload(req.body));
    res.status(201).json({ package: paintingPackage });
  } catch (error) { next(error); }
};

exports.updatePackage = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid package id' });
    const existing = await PaintingPackage.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Painting package not found' });
    const updates = packagePayload(req.body, existing);
    const paintingPackage = await PaintingPackage.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    res.json({ package: paintingPackage });
  } catch (error) { next(error); }
};

exports.deletePackage = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid package id' });
    const paintingPackage = await PaintingPackage.findByIdAndDelete(req.params.id);
    if (!paintingPackage) return res.status(404).json({ message: 'Painting package not found' });
    res.json({ message: 'Painting package deleted' });
  } catch (error) { next(error); }
};

exports.updatePaintType = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid paint type id' });
    const paintType = await PaintType.findByIdAndUpdate(req.params.id, paintTypePayload(req.body), { new: true, runValidators: true });
    if (!paintType) return res.status(404).json({ message: 'Paint type not found' });
    res.json({ paintType });
  } catch (error) { next(error); }
};

