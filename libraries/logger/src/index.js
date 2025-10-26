import pino from 'pino';

/**
 * Creates a configured logger instance
 * @param {Object} options - Logger configuration options
 * @param {string} options.level - Log level (trace, debug, info, warn, error, fatal)
 * @param {boolean} options.pretty - Enable pretty printing for development
 * @returns {Object} Logger instance
 */
export const createLogger = (options = {}) => {
  const {
    level = process.env.LOG_LEVEL || 'info',
    pretty = process.env.NODE_ENV !== 'production',
  } = options;

  const pinoConfig = {
    level,
  };

  if (pretty) {
    pinoConfig.transport = {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname',
      },
    };
  }

  return pino(pinoConfig);
};

/**
 * Default logger instance (singleton)
 */
let defaultLogger = null;

/**
 * Initializes the default logger with custom configuration
 * Call this once at application startup before using getLogger()
 * @param {Object} options - Logger configuration options
 * @param {boolean} options.global - Set logger as global.logger (default: false)
 * @returns {Object} Initialized logger instance
 * @throws {Error} If logger is already initialized
 */
export const initLogger = (options = {}) => {
  if (defaultLogger) {
    throw new Error(
      'Logger already initialized. Call initLogger only once at application startup.'
    );
  }

  const { global: setGlobal = false, ...loggerOptions } = options;
  defaultLogger = createLogger(loggerOptions);

  // Optionally set as global
  if (setGlobal) {
    globalThis.logger = defaultLogger;
  }

  return defaultLogger;
};
