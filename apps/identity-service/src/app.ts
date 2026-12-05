
import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import { authRoutes } from './routes/auth.routes.js';
import { internalRoutes } from './routes/internal.routes.js';
import { createHash } from 'node:crypto';
import { adminRoutes } from './routes/admin.routes.js';
import { responderRoutes } from './routes/responder.routes.js';

export const buildApp = () => {
  const app = Fastify({
    logger: false,
  });

  const jwtSecret = process.env.JWT_SECRET;
  console.log(
  'JWT_SECRET fingerprint:',
  createHash('sha256')
    .update(jwtSecret ?? '')
    .digest('hex')
    .slice(0, 12),
);

  if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error(
      'JWT_SECRET must be configured with at least 32 characters.',
    );
  }

  //CORS was relying on the default HTTP method configuration
  // app.register(cors, {
  //   origin: [
  //     'http://localhost:5173',
  //     'http://127.0.0.1:5173',
  //   ],
  // });

  //This CORS we explicitily setup origin, methods, allowedHeaders
  app.register(cors, {
  origin: [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], //OPTIONS — Browser CORS preflight requests.
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.register(jwt, {
    secret: jwtSecret,
    sign: {
      expiresIn: '15m',
    },
  });

  app.register(authRoutes, {
    prefix: '/api/v1/auth',
  });
  
  app.register(internalRoutes, {
    prefix: '/api/v1/internal',
  });

  app.register(adminRoutes, {
    prefix: '/api/v1/admin',
  });

  app.register(responderRoutes, {
    prefix: '/api/v1/responders',
  });

  app.get('/health', async () => ({
    status: 'ok',
    service: 'identity-service',
    message: 'CrisisFlow Identity Service is running',
  }));

  return app;
};
