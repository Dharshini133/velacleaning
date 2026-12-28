const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const OtpRecord = require('../models/OtpRecord');
const mail = require('../utils/mailer');

const OTP_MINUTES = 5;
const MAX_ATTEMPTS = 5;
const MAX_RESENDS = 3;

const signToken = (user, remember) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: remember ? '30d' : process.env.JWT_EXPIRES || '7d' });

const publicUser = (u) => ({ id: u._id, fullName: u.fullName, email: u.email, mobile: u.mobile, role: u.role, city: u.city, address: u.address, pincode: u.pincode });

const generateOtp = () => String(crypto.randomInt(100000, 1000000));
const strongPassword = (p) => typeof p === 'string' && p.length >= 8 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /\d/.test(p);
const PW_MSG = 'Password needs 8+ characters with uppercase, lowercase and a number';

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { fullName, email, mobile, password, confirmPassword, address, city, pincode } = req.body;
    if (!fullName || !email || !mobile || !password || !address || !city || !pincode)
      return res.status(400).json({ message: 'All fields are required' });
    if (password !== confirmPassword) return res.status(400).json({ message: 'Passwords do not match' });
    if (!strongPassword(password)) return res.status(400).json({ message: PW_MSG });
    if (!/^[6-9]\d{9}$/.test(mobile)) return res.status(400).json({ message: 'Enter a valid 10-digit mobile number' });
    if (!/^\d{6}$/.test(pincode)) return res.status(400).json({ message: 'Enter a valid 6-digit pincode' });

    const mailLower = email.toLowerCase().trim();
    if (await User.findOne({ email: mailLower })) return res.status(409).json({ message: 'Email already registered' });

    const otp = generateOtp();
    await OtpRecord.findOneAndUpdate(
      { email: mailLower },
      {
        email: mailLower,
        otpHash: await bcrypt.hash(otp, 8),
        payload: { fullName, email: mailLower, mobile, address, city, pincode, password: await bcrypt.hash(password, 12) },
        attempts: 0,
        resendCount: 0,
        expiresAt: new Date(Date.now() + OTP_MINUTES * 60 * 1000),
      },
      { upsert: true, new: true }
    );
    await mail.sendOtpMail(mailLower, otp);
    res.status(200).json({ message: 'OTP sent to your email', email: mailLower });
  } catch (e) { next(e); }
};

// POST /api/auth/employee-signup
exports.registerEmployee = async (req, res, next) => {
  try {
    const { fullName, email, mobile, password, confirmPassword } = req.body;
    if (
      typeof fullName !== 'string' || !fullName.trim() ||
      typeof email !== 'string' || !email.trim() ||
      typeof mobile !== 'string' || !mobile ||
      !password || !confirmPassword
    ) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (password !== confirmPassword) return res.status(400).json({ message: 'Passwords do not match' });
    if (!strongPassword(password)) return res.status(400).json({ message: PW_MSG });
    if (!/^[6-9]\d{9}$/.test(mobile)) return res.status(400).json({ message: 'Enter a valid 10-digit mobile number' });

    const mailLower = email.toLowerCase().trim();
    if (await User.findOne({ email: mailLower })) return res.status(409).json({ message: 'Email already registered' });

    const employee = await User.create({
      fullName: fullName.trim(),
      email: mailLower,
      mobile,
      password: await bcrypt.hash(password, 12),
      role: 'employee',
      approvalStatus: 'pending',
      isActive: false,
      skills: [],
    });
    res.status(201).json({
      message: 'Employee sign-up received. You can log in after the owner approves your account.',
      email: employee.email,
    });
  } catch (e) { next(e); }
};

// POST /api/auth/owner-signup
exports.registerOwner = async (req, res, next) => {
  try {
    const configuredCode = process.env.OWNER_SIGNUP_CODE;
    if (!configuredCode) {
      return res.status(503).json({ message: 'Owner sign-up is disabled. Configure OWNER_SIGNUP_CODE on the backend.' });
    }

    const { fullName, email, mobile, password, confirmPassword, setupCode } = req.body;
    if (
      typeof fullName !== 'string' || !fullName.trim() ||
      typeof email !== 'string' || !email.trim() ||
      typeof mobile !== 'string' || !mobile ||
      !password || !confirmPassword || typeof setupCode !== 'string'
    ) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    const supplied = Buffer.from(setupCode);
    const expected = Buffer.from(configuredCode);
    if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
      return res.status(403).json({ message: 'Invalid owner setup code' });
    }
    if (password !== confirmPassword) return res.status(400).json({ message: 'Passwords do not match' });
    if (!strongPassword(password)) return res.status(400).json({ message: PW_MSG });
    if (!/^[6-9]\d{9}$/.test(mobile)) return res.status(400).json({ message: 'Enter a valid 10-digit mobile number' });

    const mailLower = email.toLowerCase().trim();
    if (await User.findOne({ email: mailLower })) return res.status(409).json({ message: 'Email already registered' });

    const owner = await User.create({
      fullName: fullName.trim(),
      email: mailLower,
      mobile,
      password: await bcrypt.hash(password, 12),
      role: 'owner',
      approvalStatus: 'approved',
      isActive: true,
    });
    res.status(201).json({ message: 'Owner account created. You can now log in.', email: owner.email });
  } catch (e) { next(e); }
};

// POST /api/auth/verify-otp
exports.verifyOtp = async (req, res, next) => {
  try {
    const email = (req.body.email || '').toLowerCase().trim();
    const otp = String(req.body.otp || '');
    const record = await OtpRecord.findOne({ email });
    if (!record) return res.status(400).json({ message: 'OTP expired. Please register again.' });
    if (record.attempts >= MAX_ATTEMPTS) {
      await record.deleteOne();
      return res.status(429).json({ message: 'Too many wrong attempts. Please register again.' });
    }
    const ok = await bcrypt.compare(otp, record.otpHash);
    if (!ok) {
      record.attempts += 1;
      await record.save();
      return res.status(400).json({ message: `Invalid OTP. ${MAX_ATTEMPTS - record.attempts} attempts left.` });
    }
    const user = await User.create({ ...record.payload, role: 'customer', isVerified: true });
    await record.deleteOne();
    mail.sendWelcomeMail(user.email, user.fullName).catch(console.error);
    res.status(201).json({ message: 'Email verified. Registration complete.', token: signToken(user), user: publicUser(user) });
  } catch (e) { next(e); }
};

// POST /api/auth/resend-otp
exports.resendOtp = async (req, res, next) => {
  try {
    const email = (req.body.email || '').toLowerCase().trim();
    const record = await OtpRecord.findOne({ email });
    if (!record) return res.status(400).json({ message: 'Session expired. Please register again.' });
    if (record.resendCount >= MAX_RESENDS) return res.status(429).json({ message: 'Resend limit reached. Register again.' });
    const otp = generateOtp();
    record.otpHash = await bcrypt.hash(otp, 8);
    record.attempts = 0;
    record.resendCount += 1;
    record.expiresAt = new Date(Date.now() + OTP_MINUTES * 60 * 1000);
    await record.save();
    await mail.sendOtpMail(email, otp);
    res.json({ message: 'A new OTP has been sent' });
  } catch (e) { next(e); }
};

// POST /api/auth/login  (body: email, password, role, remember)
exports.login = async (req, res, next) => {
  try {
    const { email, password, role, remember } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: 'Invalid email or password' });
    if (role && user.role !== role) return res.status(403).json({ message: `This account is not a ${role} account` });
    if (user.role === 'employee' && user.approvalStatus === 'pending') {
      return res.status(403).json({ message: 'Your employee account is waiting for owner approval.' });
    }
    if (!user.isActive) return res.status(403).json({ message: 'Account is deactivated' });
    res.json({ token: signToken(user, remember), user: publicUser(user) });
  } catch (e) { next(e); }
};

exports.me = (req, res) => res.json({ user: publicUser(req.user) });

// POST /api/auth/forgot-password
exports.forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: (req.body.email || '').toLowerCase().trim() });
    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      user.resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
      user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();
      await mail.sendResetMail(user.email, `${process.env.CLIENT_URL}/reset-password/${token}`);
    }
    res.json({ message: 'If that email exists, a reset link has been sent.' });
  } catch (e) { next(e); }
};

// POST /api/auth/reset-password/:token
exports.resetPassword = async (req, res, next) => {
  try {
    const { password, confirmPassword } = req.body;
    if (password !== confirmPassword) return res.status(400).json({ message: 'Passwords do not match' });
    if (!strongPassword(password)) return res.status(400).json({ message: PW_MSG });
    const hash = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({ resetTokenHash: hash, resetTokenExpires: { $gt: new Date() } }).select('+resetTokenHash +resetTokenExpires');
    if (!user) return res.status(400).json({ message: 'Reset link is invalid or expired' });
    user.password = await bcrypt.hash(password, 12);
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    await user.save();
    res.json({ message: 'Password reset successful. Please login.' });
  } catch (e) { next(e); }
};

// PUT /api/auth/change-password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!(await bcrypt.compare(currentPassword || '', user.password))) return res.status(400).json({ message: 'Current password is wrong' });
    if (!strongPassword(newPassword)) return res.status(400).json({ message: PW_MSG });
    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();
    res.json({ message: 'Password changed successfully' });
  } catch (e) { next(e); }
};
