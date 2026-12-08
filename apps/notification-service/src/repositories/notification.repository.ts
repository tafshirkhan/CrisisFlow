
import { pool } from '../config/database.js';
import type {
  CreateNotificationInput,
  Notification,
} from '../types/notification.types.js';

interface NotificationRow extends Omit<Notification, 'metadata'> {
  metadata: string | Record<string, unknown>;
}

//data transformation function.
//purpose is to convert the metadata value returned from PostgreSQL into a proper JavaScript object before sending it to the frontend
const mapNotification = (row: NotificationRow): Notification => {
  return {
    ...row,
    metadata:
      typeof row.metadata === 'string'
        ? JSON.parse(row.metadata)
        : row.metadata,
  };
};

// Create a notification.
export const createNotification = async (
  input: CreateNotificationInput,
): Promise<Notification> => {
  const query = `
    INSERT INTO notifications (
      recipient_user_id,
      notification_type,
      title,
      message,
      related_incident_id,
      related_assignment_id,
      metadata
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *;
  `;

  const values = [
    input.recipientUserId,
    input.notificationType,
    input.title,
    input.message,
    input.relatedIncidentId ?? null,
    input.relatedAssignmentId ?? null,
    JSON.stringify(input.metadata ?? {}),
  ];

  const result = await pool.query<NotificationRow>(query, values);

  return mapNotification(result.rows[0]);
};

// Get notifications belonging to a user.
export const getNotificationsByRecipient = async (
  recipientUserId: string,
  limit = 20,
  offset = 0,
): Promise<Notification[]> => {
  const query = `
    SELECT *
    FROM notifications
    WHERE recipient_user_id = $1
    ORDER BY created_at DESC, id DESC
    LIMIT $2
    OFFSET $3;
  `;

  const result = await pool.query<NotificationRow>(query, [
    recipientUserId,
    limit,
    offset,
  ]);

  return result.rows.map(mapNotification);
};

// Get unread notification count for a user.
export const getUnreadNotificationCount = async (
  recipientUserId: string,
): Promise<number> => {
  const query = `
    SELECT COUNT(*) AS unread_count
    FROM notifications
    WHERE recipient_user_id = $1
      AND is_read = FALSE;
  `;

  const result = await pool.query<{ unread_count: string }>(query, [
    recipientUserId,
  ]);

  return Number(result.rows[0].unread_count);
};

// Mark a notification as read.
// A user can only mark their own notification as read.
export const markNotificationAsRead = async (
  notificationId: string,
  recipientUserId: string,
): Promise<Notification | null> => {
  const query = `
    UPDATE notifications
    SET
      is_read = TRUE,
      read_at = COALESCE(read_at, NOW())
    WHERE id = $1
      AND recipient_user_id = $2
    RETURNING *;
  `;

  const result = await pool.query<NotificationRow>(query, [
    notificationId,
    recipientUserId,
  ]);

  if (result.rows.length === 0) {
    return null;
  }

  return mapNotification(result.rows[0]);
};
