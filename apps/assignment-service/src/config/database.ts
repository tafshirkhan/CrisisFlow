
import dotenv from 'dotenv';
import pg from 'pg';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));

//This helps dot env to find the environment congigfuration
dotenv.config({
  path: resolve(currentDir, '../../../../.env'),
});

//Create the PostgreSQL connection pool. extracting the Pool class from the PostgreSQL package
const { Pool } = pg;

//.
//reads the Assignment Service database connection string from the environment.
const connectionString = process.env.ASSIGNMENT_DATABASE_URL;

if (!connectionString) {
  throw new Error(
    'ASSIGNMENT_DATABASE_URL is missing. Check the root .env file.',
  );
}

//PostgreSQL connection pool.
export const pool = new Pool({
  connectionString, //PostgreSQL connection details.
  max: 10, //Allows up to 10 database connections in this pool.
  connectionTimeoutMillis: 5000, //Waits up to 5 seconds to establish a connection before timing out.
  idleTimeoutMillis: 30000, //Closes an idle connection after 30 seconds.
});

pool.on('error', (error) => {
  console.error('Unexpected Assignment Service database pool error:', error);
});

/////This reads the Identity Service URL and internal API key from the root .env
export const identityServiceUrl =
  process.env.IDENTITY_SERVICE_URL ?? 'http://localhost:3002';

  //This reads the internal API key used when the Assignment Service communicates with the Identity Service.
export const identityServiceApiKey =
  process.env.IDENTITY_SERVICE_API_KEY;
