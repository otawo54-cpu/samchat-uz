const mongoose = require('mongoose');

if (process.env.NODE_ENV === 'production' && !process.env.MONGODB_URI) {
  throw new Error('Production muhitida MONGODB_URI sozlanishi shart.');
}

// Sayt nomi o'zgarsa ham ma'lumotlar bazasi nomi `gurung` bo'lib qoladi.
const DATABASE_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gurung';

async function connectDatabase() {
  await mongoose.connect(DATABASE_URI);
  console.log('database connected successfully');
}

module.exports = { connectDatabase };
