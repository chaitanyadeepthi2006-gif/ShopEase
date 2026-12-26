const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const DEMO_ADMIN = {
  name: 'Store Admin',
  email: 'admin@shopease.com',
  password: 'AdminPassword123',
  role: 'admin'
};

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB (shopease)');

    const existing = await User.findOne({ email: DEMO_ADMIN.email });
    if (existing) {
      if (existing.role !== 'admin') {
        existing.role = 'admin';
        await existing.save();
        console.log(`Updated role to admin: ${DEMO_ADMIN.email}`);
      } else {
        console.log(`Skipped (already exists): ${DEMO_ADMIN.email}`);
      }
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(DEMO_ADMIN.password, salt);

    await User.create({
      name: DEMO_ADMIN.name,
      email: DEMO_ADMIN.email,
      password: hashedPassword,
      role: DEMO_ADMIN.role
    });

    console.log(`Created demo admin account: ${DEMO_ADMIN.email}`);
  } catch (err) {
    console.error('Admin seeding error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedAdmin();
