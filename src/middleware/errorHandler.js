import { AppError } from '@lol-mcp/errors';

/**
 * Centralized error handling middleware for Express.
 *
 * Distinguishes between operational errors (expected, handle gracefully)
 * and programmer errors (bugs, exit process).
 *
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} _next - Express next middleware function
 */
export const errorHandler = (err, req, res, _next) => {
  // Convert non-Error objects to Error instances
  if (!(err instanceof Error)) {
    err = new Error(String(err));
  }

  const statusCode = err.statusCode || 500;
  const isOperational = err.isOperational || false;

  // Get logger from global (initialized in server.js)
  const logger = globalThis.logger;

  // Log error details
  const logContext = {
    name: err.name,
    message: err.message,
    statusCode,
    isOperational,
    url: req.url,
    method: req.method,
    stack: err.stack,
  };

  // Add any custom error properties to log context
  Object.keys(err).forEach(key => {
    if (
      !['name', 'message', 'stack', 'statusCode', 'isOperational'].includes(key)
    ) {
      logContext[key] = err[key];
    }
  });

  // Log based on error type
  if (isOperational) {
    logger.error(logContext, 'Operational error occurred');
  } else {
    logger.fatal(logContext, 'Programmer error detected - exiting process');
  }

  // Operational error: return error response and continue
  if (isOperational) {
    return res.status(statusCode).json({
      status: 'error',
      statusCode,
      message:
        process.env.NODE_ENV === 'production' ? err.message : err.message,
      // In development, include stack trace
      ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
      // Include any custom error properties
      ...Object.keys(err).reduce((acc, key) => {
        if (
          !['name', 'message', 'stack', 'statusCode', 'isOperational'].includes(
            key
          )
        ) {
          acc[key] = err[key];
        }
        return acc;
      }, {}),
    });
  }

  // Programmer error: send generic error and exit process
  res.status(500).json({
    status: 'error',
    message: 'Internal Server Error',
  });

  // Exit process - let process manager (PM2, systemd) restart the app
  // This ensures we don't continue running with corrupted state
  // eslint-disable-next-line n/no-process-exit
  process.exit(1);
};

/**
 * Handle 404 Not Found errors.
 * Place this middleware after all routes.
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const notFoundHandler = (req, res, next) => {
  const error = new AppError(`Route not found: ${req.method} ${req.url}`, 404);
  next(error);
};
