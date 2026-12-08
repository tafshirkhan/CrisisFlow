
import type { FastifyInstance } from 'fastify';

import { createInternalNotificationController } from '../controllers/internal-notification.controller.js';

import { authenticateInternal } from '../services/authenticate-internal.js';

import type { CreateNotificationInput } from '../types/notification.types.js';

export const internalNotificationRoutes = async (
  app: FastifyInstance,
): Promise<void> => {
  // Create notifications from trusted internal microservices.
  app.post<{
    Body: CreateNotificationInput;
  }>(
    '/',
    {
      preHandler: [authenticateInternal],
    },
    createInternalNotificationController,
  );
};
