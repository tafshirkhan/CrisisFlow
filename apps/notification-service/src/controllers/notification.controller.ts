
import type {
  FastifyReply,
  FastifyRequest,
} from 'fastify';

import {
  getNotificationsByRecipient,
  getUnreadNotificationCount,
  markNotificationAsRead,
} from '../repositories/notification.repository.js';

// GET /api/v1/notifications
interface GetNotificationsQuery {
  limit?: string;
  offset?: string;
}

export const getNotificationsController = async (
  request: FastifyRequest<{
    Querystring: GetNotificationsQuery;
  }>,
  reply: FastifyReply,
) => {
  const recipientUserId = request.user.sub;

  const limit = Math.min(
    Math.max(Number(request.query.limit) || 20, 1),
    100,
  );

  const offset = Math.max(
    Number(request.query.offset) || 0,
    0,
  );

  const notifications = await getNotificationsByRecipient(
    recipientUserId,
    limit,
    offset,
  );

  return reply.code(200).send({
    message: 'Notifications retrieved successfully.',
    data: notifications,
    pagination: {
      limit,
      offset,
    },
  });
};

// GET /api/v1/notifications/unread-count
export const getUnreadNotificationCountController = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const recipientUserId = request.user.sub;

  const unreadCount = await getUnreadNotificationCount(
    recipientUserId,
  );

  return reply.code(200).send({
    message: 'Unread notification count retrieved successfully.',
    data: {
      unreadCount,
    },
  });
};

// PATCH /api/v1/notifications/:id/read
export const markNotificationAsReadController = async (
  request: FastifyRequest<{
    Params: {
      id: string;
    };
  }>,
  reply: FastifyReply,
) => {
  const recipientUserId = request.user.sub;
  const { id } = request.params;

  const notification = await markNotificationAsRead(
    id,
    recipientUserId,
  );

  if (!notification) {
    return reply.code(404).send({
      message: 'Notification not found.',
    });
  }

  return reply.code(200).send({
    message: 'Notification marked as read successfully.',
    data: notification,
  });
};
