//restricts notification types to the five supported values.
export type NotificationType =
  | 'NEW_INCIDENT'
  | 'INCIDENT_ASSIGNED'
  | 'STATUS_UPDATED'
  | 'RESOLUTION_SUBMITTED'
  | 'SYSTEM';

  //represents data required to create a notification.
export interface CreateNotificationInput {
  recipientUserId: string;
  notificationType: NotificationType;
  title: string;
  message: string;
  relatedIncidentId?: string | null;
  relatedAssignmentId?: string | null;
  metadata?: Record<string, unknown>;
}

//represents a notification returned from PostgreSQL.
export interface Notification {
  id: string;
  recipient_user_id: string;
  notification_type: NotificationType;
  title: string;
  message: string;
  related_incident_id: string | null;
  related_assignment_id: string | null;
  is_read: boolean;
  created_at: Date;
  read_at: Date | null;
  metadata: Record<string, unknown>;
}
