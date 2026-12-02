
import type { FastifyInstance } from 'fastify';

import { getReportsAnalyticsHandler } from '../controllers/reports.controller.js';
import { authorize } from '../services/authorize.js';

export default async function reportsRoutes(
  fastify: FastifyInstance,
) {
  fastify.get(
    '/analytics',
    {
      preHandler: authorize('ADMIN', 'DISPATCHER'),
    },
    getReportsAnalyticsHandler,
  );
}
