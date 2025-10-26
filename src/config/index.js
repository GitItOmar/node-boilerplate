import convict from 'convict';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Define schema with validation
const config = convict({
  env: {
    doc: 'Application environment',
    format: ['production', 'development'],
    default: 'development',
    env: 'NODE_ENV',
  },
  server: {
    port: {
      doc: 'Port to bind',
      format: 'port',
      default: 3000,
      env: 'PORT',
    },
  },
});

// Load environment-specific config
const env = config.get('env');
const configPath = join(__dirname, `${env}.json`);

config.loadFile(configPath);

// Validate config (fail fast on startup)
config.validate({ allowed: 'strict' });

export default config.getProperties();
