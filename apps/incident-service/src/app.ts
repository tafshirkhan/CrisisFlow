
import Fastify from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import jwt from '@fastify/jwt';
import { createHash } from 'node:crypto';
import reportsRoutes from './routes/reports.routes.js';

import { incidentRoutes } from './routes/incident.routes.js';

//Create the Fastify application, buildApp()? It separates application configuration from server startup.
export const buildApp = () => {
  const app = Fastify({
    logger: false,
  });

  //reads the JWT secret from the root .env file.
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

  //CORS Allow requests from the React frontend. allowed to make browser-based requests to your backend.
  app.register(cors, {
    origin: [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
    ],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], //OPTIONS — Browser CORS preflight requests.
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Verify JWT tokens issued by the Identity Service.
  app.register(jwt, {
    secret: jwtSecret,
  });

  // Enable multipart file uploads. enables the backend to receive file uploads.
  app.register(multipart, {
    limits: {
      fileSize: 50 * 1024 * 1024, // 50 MB per file
      files: 1, // One file per request
    },
  });

  //allows developers or monitoring systems to check whether the service is responding.
  app.get('/health', async () => {
    return {
      status: 'ok',
      service: 'incident-service',
      message:
        'CrisisFlow Incident Service is perfectly running!!!!',
    };
  });

  //This registers all routes defined in incident.routes.js
  app.register(incidentRoutes, {
    prefix: '/api/v1/incidents',
  });

  app.register(reportsRoutes, {
    prefix: '/api/v1/reports',
  });

  return app;
};
