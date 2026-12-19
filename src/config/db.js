// ============================================================
// MongoDB bazasiga ulanish
// ============================================================
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB ulandi: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB ga ulanishda xato:', error.message);
    // Baza bo'lmasa server ishga tushmaydi
    process.exit(1);
  }
};

module.exports = connectDB;
