require('dotenv').config();

const app = require('./app');
const { closeDatabase, connectDatabase } = require('./config/database');
const { seedDatabase } = require('./seed');

const port = Number(process.env.PORT) || 5000;
let server;
let isShuttingDown = false;

async function start() {
  await connectDatabase();
  await seedDatabase();
  server = app.listen(port, () => {
    console.log(`KÉFIRÚ API listening on port ${port}.`);
  });
}

async function shutdown(signal) {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;
  console.log(`Received ${signal}; shutting down.`);
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
  await closeDatabase();
}

process.on('SIGINT', () => shutdown('SIGINT').catch((error) => {
  console.error('Shutdown failed:', error);
  process.exitCode = 1;
}));
process.on('SIGTERM', () => shutdown('SIGTERM').catch((error) => {
  console.error('Shutdown failed:', error);
  process.exitCode = 1;
}));

start().catch(async (error) => {
  console.error('KÉFIRÚ API startup failed:', error);
  await closeDatabase().catch((closeError) => console.error('Database cleanup failed:', closeError));
  process.exitCode = 1;
});
