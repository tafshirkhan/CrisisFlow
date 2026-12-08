
import dotenv from 'dotenv';
import pg from 'pg';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));

// Load environment variables from the CrisisFlow project root.
dotenv.config({
  path: resolve(currentDir, '../../../../.env'),
});

const { Pool } = pg;

const connectionString = process.env.NOTIFICATION_DATABASE_URL;

if (!connectionString) {
  throw new Error(
    'NOTIFICATION_DATABASE_URL is missing. Check the root .env file.',
  );
}

export const pool = new Pool({
  connectionString,
  max: 10,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
});

pool.on('error', (error) => {
  console.error('Unexpected Notification PostgreSQL pool error:', error);
});
