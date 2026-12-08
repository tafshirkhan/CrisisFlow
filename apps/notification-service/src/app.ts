
import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import { notificationRoutes } from './routes/notification.routes.js';
import { internalNotificationRoutes } from './routes/internal-notification.routes.js';

export const buildApp = () => {
  const app = Fastify({
    logger: true,
  });

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error(
      'JWT_SECRET must be configured with at least 32 characters.',
    );
  }

  // Allow requests from the CrisisFlow React frontend.
  app.register(cors, {
    origin: [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
    ],
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Verify JWT tokens issued by the Identity Service.
  app.register(jwt, {
    secret: jwtSecret,
  });

  // Health check endpoint.
  app.get('/health', async () => {
    return {
      status: 'ok',
      service: 'notification-service',
      message: 'CrisisFlow Notification Service is running.',
    };
  });

  // Notification API routes.
 app.register(notificationRoutes, {
    prefix: '/api/v1/notifications',
 });

 // Internal notification routes for trusted microservices.
 app.register(internalNotificationRoutes, {
    prefix: '/api/v1/internal/notifications',
 });

  return app;
};
