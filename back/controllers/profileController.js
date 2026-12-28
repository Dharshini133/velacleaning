const User = require('../models/User');
const Address = require('../models/Address');

// PUT /api/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { fullName, mobile, address, city, pincode } = req.body;
    if (mobile && !/^[6-9]\d{9}$/.test(mobile)) return res.status(400).json({ message: 'Enter a valid 10-digit mobile number' });
    if (pincode && !/^\d{6}$/.test(pincode)) return res.status(400).json({ message: 'Enter a valid 6-digit pincode' });
    const u = req.user;
    if (fullName) u.fullName = fullName;
    if (mobile) u.mobile = mobile;
    if (address !== undefined) u.address = address;
    if (city !== undefined) u.city = city;
    if (pincode) u.pincode = pincode;
    await u.save();
    res.json({ message: 'Profile updated', user: { id: u._id, fullName: u.fullName, email: u.email, mobile: u.mobile, role: u.role, city: u.city, address: u.address, pincode: u.pincode } });
  } catch (e) { next(e); }
};

// ----- saved addresses -----
const clean = (b) => ({ label: b.label, line: b.line, city: b.city, pincode: b.pincode, isDefault: !!b.isDefault });

exports.listAddresses = async (req, res, next) => {
  try { res.json({ addresses: await Address.find({ user: req.user._id }).sort('-isDefault -createdAt') }); } catch (e) { next(e); }
};

exports.addAddress = async (req, res, next) => {
  try {
    const data = clean(req.body);
    const count = await Address.countDocuments({ user: req.user._id });
    if (count >= 10) return res.status(400).json({ message: 'You can save up to 10 addresses' });
    if (count === 0) data.isDefault = true;
    if (data.isDefault) await Address.updateMany({ user: req.user._id }, { isDefault: false });
    res.status(201).json({ address: await Address.create({ ...data, user: req.user._id }) });
  } catch (e) { next(e); }
};

exports.updateAddress = async (req, res, next) => {
  try {
    const data = clean(req.body);
    if (data.isDefault) await Address.updateMany({ user: req.user._id }, { isDefault: false });
    const a = await Address.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, data, { new: true, runValidators: true });
    if (!a) return res.status(404).json({ message: 'Address not found' });
    res.json({ address: a });
  } catch (e) { next(e); }
};

exports.deleteAddress = async (req, res, next) => {
  try {
    const a = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!a) return res.status(404).json({ message: 'Address not found' });
    if (a.isDefault) {
      const next1 = await Address.findOne({ user: req.user._id });
      if (next1) { next1.isDefault = true; await next1.save(); }
    }
    res.json({ message: 'Address deleted' });
  } catch (e) { next(e); }
};