
import { pool } from './config/database.js';
import { buildApp } from './app.js';

const app = buildApp();

const start = async (): Promise<void> => {
  try {
    const address = await app.listen({
      port: Number(process.env.NOTIFICATION_PORT ?? 3005),
      host: '127.0.0.1',
    });

    app.log.info(`Notification Service is running at ${address}`);
  } catch (error) {
    app.log.error(error);
    await app.close();
    await pool.end();
    process.exitCode = 1;
  }
};

const shutdown = async (): Promise<void> => {
  app.log.info('Shutting down Notification Service...');

  await app.close();
  await pool.end();
};

process.on('SIGINT', () => {
  void shutdown();
});

process.on('SIGTERM', () => {
  void shutdown();
});

void start();
