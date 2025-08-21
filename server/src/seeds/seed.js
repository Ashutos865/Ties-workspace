import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { hashPassword } from '../utils/passwords.js';

// --- Configuration for the Default Admin User ---
const ADMIN_EMAIL = 'admin@workspace.com';
const ADMIN_PASSWORD = 'password123';
const ADMIN_FULLNAME = 'Admin User';
// ------------------------------------------------

const seedDatabase = async () => {
  console.log('🌱 Starting database seed process...');

  try {
    // 1. Connect to the database
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected for seeding.');

    // 2. Check if the admin user already exists
    const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });

    if (existingAdmin) {
      console.log('ℹ️ Admin user already exists. No action taken.');
    } else {
      // 3. If no admin exists, create one
      console.log('🔧 Admin user not found. Creating a new one...');
      const hashedPassword = await hashPassword(ADMIN_PASSWORD);

      const adminUser = new User({
        email: ADMIN_EMAIL,
        passwordHash: hashedPassword,
        fullName: ADMIN_FULLNAME,
        role: 'ADMIN', // Explicitly set the role to ADMIN
      });

      await adminUser.save();
      console.log('✅ Default admin user created successfully!');
      console.log(`   Email: ${ADMIN_EMAIL}`);
      console.log(`   Password: ${ADMIN_PASSWORD}`);
    }
  } catch (error) {
    console.error('❌ Error during database seeding:', error);
    process.exit(1); // Exit with an error code
  } finally {
    // 4. Disconnect from the database
    await mongoose.disconnect();
    console.log('🔌 MongoDB disconnected.');
  }
};

// Run the seeder function
seedDatabase();
