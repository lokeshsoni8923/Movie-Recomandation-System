require('dotenv').config();
const app = require('./app');
const { testConnection } = require('./config/db');
const { prewarmTrailerCache } = require('./controllers/movieController');

const PORT = process.env.PORT || 5000;

// Prevent unhandled errors from crashing the server
process.on('uncaughtException', (err) => {
  console.error('[uncaughtException]', err.message);
});
process.on('unhandledRejection', (reason) => {
  console.error('[unhandledRejection]', reason);
});

const start = async () => {
  await testConnection();
  const server = app.listen(PORT, () => {
    console.log(`[Server] Running on http://localhost:${PORT} (${process.env.NODE_ENV})`);
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[Server] Port ${PORT} already in use. Kill the process and restart.`);
    } else {
      console.error('[Server] Error:', err.message);
    }
  });
  setTimeout(prewarmTrailerCache, 3000);
};

start().catch(err => {
  console.error('[Server] Failed to start:', err);
  process.exit(1);
});
