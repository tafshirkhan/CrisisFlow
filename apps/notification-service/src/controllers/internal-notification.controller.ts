
import type {
  FastifyReply,
  FastifyRequest,
} from 'fastify';

import { createNotification } from '../repositories/notification.repository.js';

import type {
  CreateNotificationInput,
  NotificationType,
} from '../types/notification.types.js';

const allowedNotificationTypes: NotificationType[] = [
  'NEW_INCIDENT',
  'INCIDENT_ASSIGNED',
  'STATUS_UPDATED',
  'RESOLUTION_SUBMITTED',
  'SYSTEM',
];

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const createInternalNotificationController = async (
  request: FastifyRequest<{
    Body: CreateNotificationInput;
  }>,
  reply: FastifyReply,
) => {
  const {
    recipientUserId,
    notificationType,
    title,
    message,
    relatedIncidentId,
    relatedAssignmentId,
    metadata,
  } = request.body;

  // Validate recipient ID.
  if (!recipientUserId || !uuidRegex.test(recipientUserId)) {
    return reply.code(400).send({
      message: 'A valid recipient user ID is required.',
    });
  }

  // Validate notification type.
  if (!allowedNotificationTypes.includes(notificationType)) {
    return reply.code(400).send({
      message: 'Invalid notification type.',
    });
  }

  // Validate title and message.
  if (
    typeof title !== 'string' ||
    !title.trim() ||
    title.length > 200 ||
    typeof message !== 'string' ||
    !message.trim()
  ) {
    return reply.code(400).send({
      message: 'A valid title and message are required.',
    });
  }

  // Validate optional related IDs.
  if (
    relatedIncidentId != null &&
    !uuidRegex.test(relatedIncidentId)
  ) {
    return reply.code(400).send({
      message: 'Invalid related incident ID.',
    });
  }

  if (
    relatedAssignmentId != null &&
    !uuidRegex.test(relatedAssignmentId)
  ) {
    return reply.code(400).send({
      message: 'Invalid related assignment ID.',
    });
  }

  if (
    metadata !== undefined &&
    (metadata === null ||
      typeof metadata !== 'object' ||
      Array.isArray(metadata))
  ) {
    return reply.code(400).send({
      message: 'Metadata must be a JSON object.',
    });
  }

  try {
    const input: CreateNotificationInput = {
      recipientUserId,
      notificationType,
      title: title.trim(),
      message: message.trim(),
      relatedIncidentId,
      relatedAssignmentId,
      metadata,
    };

    const notification = await createNotification(input);

    return reply.code(201).send({
      message: 'Notification created successfully.',
      data: notification,
    });
  } catch (error) {
    request.log.error(error, 'Failed to create notification');

    return reply.code(500).send({
      message: 'Unable to create notification.',
    });
  }
};
