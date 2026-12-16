const mongoose = require('mongoose');

// Ishga tushirish: node --env-file-if-exists=.env scripts/check-db.js
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gurung';

(async () => {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
    const db = mongoose.connection.db;
    const info = await db.admin().serverInfo();
    console.log('connected: yes');
    console.log('database name:', db.databaseName);
    console.log('server version:', info.version);
    const collections = await db.listCollections().toArray();
    for (const c of collections) {
      const count = await db.collection(c.name).countDocuments();
      console.log(`collection ${c.name}: ${count} docs`);
    }
    if (collections.length === 0) console.log('collections: none');
  } catch (error) {
    console.log('connected: no');
    console.log('error:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
