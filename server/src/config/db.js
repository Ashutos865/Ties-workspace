import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      console.error('FATAL ERROR: MONGO_URI is not defined in the .env file.');
      process.exit(1); // Exit the process with a failure code
    }
    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB Connected...');
  } catch (err) {
    console.error('❌ MongoDB Connection Error:', err.message);
    process.exit(1); // Exit the process with a failure code
  }
};
