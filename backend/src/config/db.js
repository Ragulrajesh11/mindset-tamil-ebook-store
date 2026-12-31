const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mindset_tamil';
  try {
    await mongoose.connect(uri);
    console.log('[DB] Connected to MongoDB successfully');
  } catch (err) {
    console.error('[DB] MongoDB connection error:', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
