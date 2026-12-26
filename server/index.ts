import app from './app.js';

const PORT = Number(process.env.PORT) || 4000;

const server = app.listen(PORT, () => {
  console.log(`GateFlow OLake API running at http://localhost:${PORT}`);
});

function shutdown(signal: string) {
  console.log(`\nReceived ${signal}, shutting down GateFlow API cleanly...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
