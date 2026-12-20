const mongoose = require('mongoose');

async function connectDB() {
  const url = process.env.MONGODB_URL || 'mongodb://127.0.0.1:27017/expense-tracker';
  await mongoose.connect(url);
  console.log('MongoDB connected');
}

module.exports = connectDB;
