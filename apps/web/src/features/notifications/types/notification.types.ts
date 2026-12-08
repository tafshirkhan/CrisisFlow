export type NotificationType =
  | 'NEW_INCIDENT'
  | 'INCIDENT_ASSIGNED'
  | 'STATUS_UPDATED'
  | 'RESOLUTION_SUBMITTED'
  | 'SYSTEM';

export interface Notification {
  id: string;
  recipient_user_id: string;
  notification_type: NotificationType;
  title: string;
  message: string;
  related_incident_id: string | null;
  related_assignment_id: string | null;
  is_read: boolean;
  created_at: string;
  read_at: string | null;
  metadata: Record<string, unknown>;
}

export interface NotificationsResponse {
  message: string;
  data: Notification[];
  pagination: {
    limit: number;
    offset: number;
  };
}

export interface UnreadNotificationCountResponse {
  message: string;
  data: {
    unreadCount: number;
  };
}

export interface MarkNotificationAsReadResponse {
  message: string;
  data: Notification;
}