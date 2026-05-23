require('dotenv').config();
const http = require('http');
const app = require('./app');
const { connectDB } = require('./config/db');
const { attachSignaling } = require('./socket/signaling');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await connectDB();
    const server = http.createServer(app);
    attachSignaling(server);
    server.listen(PORT, () => {
      console.log(`[nexus-backend] listening on :${PORT} (${process.env.NODE_ENV})`);
    });

    const shutdown = (signal) => {
      console.log(`\n[nexus-backend] ${signal} received, closing...`);
      server.close(() => process.exit(0));
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[nexus-backend] fatal startup error:', err);
    process.exit(1);
  }
})();
