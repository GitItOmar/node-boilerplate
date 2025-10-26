import { initLogger } from '@lol-mcp/logger';
import config from './config/index.js';

// Initialize logger FIRST, before importing any other modules that might use it
initLogger({
  global: true, // Makes logger available globally as 'logger'
  level: process.env.LOG_LEVEL || 'info',
});

// Import app AFTER logger initialization
const { default: app } = await import('./app.js');

const { logger } = globalThis;
const { port } = config.server;

const server = app.listen(port, () => {
  logger.info({ port, url: `http://localhost:${port}` }, 'Server started');
});

server.on('error', (error) => {
  logger.error({ error: error.message, code: error.code }, 'Server error');
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
  });
});

// Handle unhandled promise rejections (programmer errors)
process.on('unhandledRejection', (reason, promise) => {
  const error = reason instanceof Error ? reason : new Error(String(reason));
  logger.fatal('Unhandled Promise Rejection - Programmer Error', {
    error: error.message,
    stack: error.stack,
  });
  process.exit(1);
});

// Handle uncaught exceptions (programmer errors)
process.on('uncaughtException', error => {
  logger.fatal('Uncaught Exception - Programmer Error', {
    error: error.message,
    stack: error.stack,
  });
  process.exit(1);
});
