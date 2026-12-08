import type {
  CreateNotificationPayload,
} from '../types/notification-client.types.js';

const notificationServiceUrl =
  process.env.NOTIFICATION_SERVICE_URL;

const internalApiKey =
  process.env.INTERNAL_SERVICE_API_KEY;

export const sendNotification = async (
  notification: CreateNotificationPayload,
): Promise<void> => {
  if (!notificationServiceUrl || !internalApiKey) {
    throw new Error(
      'Notification Service configuration is missing.',
    );
  }

  const response = await fetch(
    `${notificationServiceUrl}/api/v1/internal/notifications`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-internal-api-key': internalApiKey,
      },
      body: JSON.stringify(notification),
      signal: AbortSignal.timeout(5000),
    },
  );

  if (!response.ok) {
    throw new Error(
      `Notification Service returned HTTP ${response.status}.`,
    );
  }
};