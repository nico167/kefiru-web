const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let memoryServer;

async function connectDatabase() {
  const uri = process.env.MONGO_URI;

  if (uri) {
    await mongoose.connect(uri);
    console.log('Connected to configured MongoDB instance.');
    return;
  }

  memoryServer = await MongoMemoryServer.create({
    instance: { launchTimeout: 60000 }
  });
  await mongoose.connect(memoryServer.getUri());
  console.log('Connected to an in-memory MongoDB instance.');
}

async function closeDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = undefined;
  }
}

module.exports = { closeDatabase, connectDatabase };
