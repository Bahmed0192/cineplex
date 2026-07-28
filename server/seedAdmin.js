import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from './models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from the server directory root
dotenv.config({ path: path.join(__dirname, '.env') });

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const mongoUri = process.env.MONGODB_URI;

  if (!email || !password) {
    console.error('ERROR: ADMIN_EMAIL and ADMIN_PASSWORD must be defined in your server/.env file.');
    process.exit(1);
  }

  if (!mongoUri) {
    console.error('ERROR: MONGODB_URI must be defined in your server/.env file.');
    process.exit(1);
  }

  try {
    console.log(`Connecting to MongoDB...`);
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB successfully.');

    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) {
      console.log(`User with email "${email}" already exists. Promoting to admin if not already...`);
      if (existingAdmin.role !== 'admin') {
        existingAdmin.role = 'admin';
        await existingAdmin.save();
        console.log('User promoted to admin successfully.');
      } else {
        console.log('User is already an admin.');
      }
      process.exit(0);
    }

    console.log(`Creating admin account for ${email}...`);
    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({
      name: 'System Admin',
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'admin',
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80',
      bio: 'System Administrator and Lead Editorial Curator.'
    });

    console.log('Admin account created successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding admin failed:', err);
    process.exit(1);
  }
};

seedAdmin();
