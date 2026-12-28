const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const mail = require('../utils/mailer');

// Owner creates employees (no public employee registration)
exports.createEmployee = async (req, res, next) => {
  try {
    const { fullName, email, mobile, skills } = req.body;
    if (!fullName || !email || !mobile) return res.status(400).json({ message: 'Name, email and mobile are required' });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'Email already exists' });
    const tempPassword = 'Nn@' + crypto.randomBytes(4).toString('hex');
    const emp = await User.create({
      fullName, email, mobile, skills: skills || [],
      password: await bcrypt.hash(tempPassword, 12),
      role: 'employee', isVerified: true,
    });
    mail.sendAccountMail(emp.email, emp.fullName, tempPassword).catch(console.error);
    res.status(201).json({ message: 'Employee created. Login details emailed.', employee: { id: emp._id, fullName: emp.fullName, email: emp.email } });
  } catch (e) { next(e); }
};

exports.listEmployees = async (req, res, next) => {
  try { res.json({ employees: await User.find({ role: 'employee' }).sort('-createdAt') }); } catch (e) { next(e); }
};

exports.approveEmployee = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid employee id' });
    const employee = await User.findOne({ _id: req.params.id, role: 'employee' });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    employee.approvalStatus = 'approved';
    employee.isActive = true;
    await employee.save();
    res.json({ message: 'Employee account approved', employee: { id: employee._id, fullName: employee.fullName, email: employee.email, isActive: employee.isActive, approvalStatus: employee.approvalStatus } });
  } catch (e) { next(e); }
};

exports.stats = async (req, res, next) => {
  try {
    const [customers, employees] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'employee' }),
    ]);
    res.json({ customers, employees, services: 0, bookings: 0, pending: 0, completed: 0, revenue: 0 });
  } catch (e) { next(e); }
};
