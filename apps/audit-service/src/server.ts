
import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';

import auditRoutes from './routes/audit.routes.js';

const fastify = Fastify({
  logger: true,
});

// Register CORS
await fastify.register(cors, {
  origin: true,
});

// Register JWT
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  throw new Error('JWT_SECRET is not configured');
}
await fastify.register(jwt, {
  secret: jwtSecret,
});

// Health check
fastify.get('/health', async () => {
  return {
    service: 'Audit Service',
    status: 'running',
  };
});

// Register Audit API routes
await fastify.register(auditRoutes, {
  prefix: '/api/audit',
});

// Start server
const start = async () => {
  try {
    const port = Number(process.env.AUDIT_PORT || 3004);

    await fastify.listen({
      port,
      host: '0.0.0.0',
    });

    console.log(`Audit Service running on port ${port}`);
  } catch (error) {
    fastify.log.error(error);
    process.exit(1);
  }
};

start();
