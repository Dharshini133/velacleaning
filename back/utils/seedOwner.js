require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = (process.env.OWNER_EMAIL || 'owner@velacleaning.com').toLowerCase();
  if (await User.findOne({ email })) {
    console.log('Owner already exists:', email);
  } else {
    await User.create({
      fullName: 'Vela Cleaning Owner', email, mobile: '9999999999',
      password: await bcrypt.hash(process.env.OWNER_PASSWORD || 'Owner@12345', 12),
      role: 'owner', isVerified: true,
    });
    console.log('Owner created:', email);
  }
  await mongoose.disconnect();
})();
