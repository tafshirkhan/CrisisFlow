import { pool } from '../config/database.js';

async function testConnection() {
  try {
    const result = await pool.query('SELECT NOW()');

    console.log('Audit database connected successfully!');
    console.log('Database time:', result.rows[0].now);
  } catch (error) {
    console.error('Audit database connection failed:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

testConnection();