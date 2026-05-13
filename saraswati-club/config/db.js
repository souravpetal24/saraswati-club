const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/bagdevi-sangha';
  try {
    await mongoose.connect(uri);
    console.log(`  🌼  MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    console.error('  ✗  MongoDB connection failed:', err.message);
    console.error('     Check that MongoDB is running, or set MONGO_URI in .env');
    process.exit(1);
  }
}

module.exports = connectDB;
