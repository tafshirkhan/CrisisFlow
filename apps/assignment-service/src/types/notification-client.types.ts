export type NotificationType =
  | 'NEW_INCIDENT'
  | 'INCIDENT_ASSIGNED'
  | 'STATUS_UPDATED'
  | 'RESOLUTION_SUBMITTED'
  | 'SYSTEM';

export interface CreateNotificationPayload {
  recipientUserId: string;
  notificationType: NotificationType;
  title: string;
  message: string;
  relatedIncidentId?: string | null;
  relatedAssignmentId?: string | null;
  metadata?: Record<string, unknown>;
}