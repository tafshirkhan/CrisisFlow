
import { pool } from '../config/database.js';

const testConnection = async (): Promise<void> => {
  try {
    const result = await pool.query('SELECT NOW() AS current_time');

    console.log('Notification Service database connected successfully.');
    console.log('Database time:', result.rows[0].current_time);
  } catch (error) {
    console.error('Notification Service database connection failed:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

void testConnection();
