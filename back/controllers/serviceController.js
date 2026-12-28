const Service = require('../models/Service');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildFilter = (q, activeOnly) => {
  const f = {};
  if (activeOnly) f.isActive = true;
  if (['cleaning', 'maintenance'].includes(q.type)) f.type = q.type;
  if (q.subCategory) f.subCategory = q.subCategory;
  if (q.q) f.name = { $regex: escapeRegex(String(q.q).trim()), $options: 'i' };
  if (q.minPrice || q.maxPrice) {
    f.startingPrice = {};
    if (q.minPrice) f.startingPrice.$gte = Number(q.minPrice);
    if (q.maxPrice) f.startingPrice.$lte = Number(q.maxPrice);
  }
  return f;
};

const sortMap = {
  price_asc: { startingPrice: 1 },
  price_desc: { startingPrice: -1 },
  popular: { bookingCount: -1, name: 1 },
  name: { subCategory: 1, name: 1 },
};

// GET /api/services  (public, only active services)
exports.list = async (req, res, next) => {
  try {
    const services = await Service.find(buildFilter(req.query, true)).sort(sortMap[req.query.sort] || sortMap.name);
    res.json({ services });
  } catch (e) { next(e); }
};

// GET /api/services/admin/all  (owner, includes inactive)
exports.adminList = async (req, res, next) => {
  try {
    const services = await Service.find(buildFilter(req.query, false)).sort(sortMap[req.query.sort] || sortMap.name);
    res.json({ services });
  } catch (e) { next(e); }
};

// GET /api/services/subcategories?type=cleaning
exports.subCategories = async (req, res, next) => {
  try {
    const f = { isActive: true };
    if (['cleaning', 'maintenance'].includes(req.query.type)) f.type = req.query.type;
    res.json({ subCategories: (await Service.distinct('subCategory', f)).sort() });
  } catch (e) { next(e); }
};

// GET /api/services/:id
exports.getOne = async (req, res, next) => {
  try {
    const s = await Service.findById(req.params.id);
    if (!s || (!s.isActive && req.user?.role !== 'owner')) return res.status(404).json({ message: 'Service not found' });
    res.json({ service: s });
  } catch (e) { next(e); }
};

const pick = (b) => ({
  name: b.name, type: b.type, subCategory: b.subCategory, description: b.description,
  image: b.image || '', startingPrice: Number(b.startingPrice), duration: b.duration,
  details: Array.isArray(b.details) ? b.details.map((d) => String(d).trim()).filter(Boolean) : [],
  isActive: b.isActive !== false,
});

// POST /api/services  (owner)
exports.create = async (req, res, next) => {
  try {
    const data = pick(req.body);
    if (data.image && !/^https?:\/\//i.test(data.image)) return res.status(400).json({ message: 'Image must be an http(s) URL' });
    res.status(201).json({ service: await Service.create(data) });
  } catch (e) { next(e); }
};

// PUT /api/services/:id  (owner)
exports.update = async (req, res, next) => {
  try {
    const data = pick(req.body);
    if (data.image && !/^https?:\/\//i.test(data.image)) return res.status(400).json({ message: 'Image must be an http(s) URL' });
    const s = await Service.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!s) return res.status(404).json({ message: 'Service not found' });
    res.json({ service: s });
  } catch (e) { next(e); }
};

// DELETE /api/services/:id  (owner)
exports.remove = async (req, res, next) => {
  try {
    const s = await Service.findByIdAndDelete(req.params.id);
    if (!s) return res.status(404).json({ message: 'Service not found' });
    res.json({ message: 'Service deleted' });
  } catch (e) { next(e); }
};