const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// Ishga tushirish: node --env-file-if-exists=.env scripts/backup-db.js
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gurung';

async function connect() {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
}

(async () => {
  try {
    await connect();
    const db = mongoose.connection.db;
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const dir = path.join(__dirname, '..', 'backups', stamp);
    fs.mkdirSync(dir, { recursive: true });

    const collections = await db.listCollections().toArray();
    const manifest = { database: db.databaseName, createdAt: new Date().toISOString(), collections: {} };

    for (const c of collections) {
      const docs = await db.collection(c.name).find({}).toArray();
      fs.writeFileSync(path.join(dir, `${c.name}.json`), JSON.stringify(docs, null, 2));
      manifest.collections[c.name] = docs.length;
      console.log(`${c.name}: ${docs.length} docs -> backups/${stamp}/${c.name}.json`);
    }

    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2));
    console.log(`backup done: ${path.join('backups', stamp)} (database: ${db.databaseName})`);
  } catch (error) {
    console.error('backup failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
