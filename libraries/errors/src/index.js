/**
 * Base application error class for operational errors.
 *
 * All custom errors should extend this class to ensure consistent
 * error handling across the application.
 *
 * @class AppError
 * @extends {Error}
 */
export class AppError extends Error {
  /**
   * Creates an instance of AppError.
   *
   * @param {string} message - Human-readable error message
   * @param {number} [statusCode=500] - HTTP status code for the error
   */
  constructor(message, statusCode = 500) {
    super(message);

    // Set error name to the class name for easier identification
    this.name = this.constructor.name;

    // HTTP status code (default to 500 Internal Server Error)
    this.statusCode = statusCode;

    // Mark as operational error (expected errors during normal operation)
    // Set to false for programmer errors (bugs that should crash the app)
    this.isOperational = true;

    // Capture stack trace, excluding constructor call from it
    Error.captureStackTrace(this, this.constructor);
  }
}
