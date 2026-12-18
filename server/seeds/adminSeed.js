
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');

const adminSeed = async () => {
  try {
    const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
    }

    if (ADMIN_PASSWORD.length < 12) {
      throw new Error('Admin password must be at least 12 characters long');
    }

    const normalizedEmail = ADMIN_EMAIL.trim().toLowerCase();

    console.log('Checking for existing admin...');

    const existingAdmin = await User.findOne({ role: 'admin' }).maxTimeMS(10000);

    if (existingAdmin) {
      console.log('An admin account already exists.');
      return;
    }

    console.log('Checking whether email is already registered...');

    const existingUser = await User.findOne({
      email: normalizedEmail
    }).maxTimeMS(10000);

    if (existingUser) {
      throw new Error('This email already belongs to another user.');
    }

    console.log('Hashing admin password...');

    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

    console.log('Creating admin account...');

    await User.create({
      name: 'OpsPilot Admin',
      email: normalizedEmail,
      passwordHash,
      role: 'admin'
    });

    console.log('Admin account created successfully.');
  } catch (error) {
    console.error('Admin seed error:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('Database connection closed.');
  }
};

const startSeed = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is missing from .env');
    }

    console.log('Connecting to MongoDB...');

    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000
    });

    console.log('Connected to MongoDB.');

    await adminSeed();
  } catch (error) {
    console.error('Seed connection error:', error.message);
    process.exitCode = 1;

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

startSeed();
