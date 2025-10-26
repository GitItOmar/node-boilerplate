import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/index.js';

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Favicon handler - silently ignore favicon requests
app.get('/favicon.ico', (req, res) => {
  res.status(204).end();
});

// 404 handler - must come after all routes
app.use(notFoundHandler);

// Error handler - must be last middleware
app.use(errorHandler);

export default app;
