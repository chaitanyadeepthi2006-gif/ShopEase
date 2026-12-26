const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const adminEmail = process.env.ADMIN_EMAIL ? process.env.ADMIN_EMAIL.trim() : '';
const adminPassword = process.env.ADMIN_PASSWORD || '';
const adminName = process.env.ADMIN_NAME ? process.env.ADMIN_NAME.trim() : 'Store Admin';

if (!adminEmail || !adminPassword) {
  console.error('Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in backend/.env before running seedAdmin.js.');
  process.exit(1);
}

if (!process.env.MONGO_URI) {
  console.error('Error: MONGO_URI must be set in backend/.env before running seedAdmin.js.');
  process.exit(1);
}

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB (shopease)');

    const existing = await User.findOne({ email: adminEmail });
    if (existing) {
      if (existing.role !== 'admin') {
        existing.role = 'admin';
        await existing.save();
        console.log(`Updated role to admin: ${adminEmail}`);
      } else {
        console.log(`Skipped (already exists): ${adminEmail}`);
      }
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    await User.create({
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: 'admin'
    });

    console.log(`Created admin account: ${adminEmail}`);
  } catch (err) {
    console.error('Admin seeding error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedAdmin();
