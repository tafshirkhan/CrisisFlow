
import type { FastifyInstance } from 'fastify';

import {
  getNotificationsController,
  getUnreadNotificationCountController,
  markNotificationAsReadController,
} from '../controllers/notification.controller.js';

import { authenticate } from '../services/authenticate.js';

export const notificationRoutes = async (
  app: FastifyInstance,
): Promise<void> => {
  // Get authenticated user's notifications.
  app.get<{
    Querystring: {
      limit?: string;
      offset?: string;
    };
  }>(
    '/',
    {
      preHandler: [authenticate],
    },
    getNotificationsController,
  );

  // Get authenticated user's unread notification count.
  app.get(
    '/unread-count',
    {
      preHandler: [authenticate],
    },
    getUnreadNotificationCountController,
  );

  // Mark an individual notification as read.
  app.patch<{
    Params: {
      id: string;
    };
  }>(
    '/:id/read',
    {
      preHandler: [authenticate],
    },
    markNotificationAsReadController,
  );
};
