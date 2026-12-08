import axios from 'axios';

import type {
  MarkNotificationAsReadResponse,
  NotificationsResponse,
  UnreadNotificationCountResponse,
} from '../types/notification.types';

const API_BASE_URL =
  import.meta.env.VITE_NOTIFICATION_API_URL ??
  'http://127.0.0.1:3005/api/v1';

const api = axios.create({
  baseURL: `${API_BASE_URL}/notifications`,
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('crisisflow_access_token');

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }

  return config;
});

export async function getNotifications(
  limit = 20,
  offset = 0,
): Promise<NotificationsResponse> {
  const response = await api.get<NotificationsResponse>('/', {
    params: { limit, offset },
  });

  return response.data;
}

export async function getUnreadNotificationCount(): Promise<number> {
  const response =
    await api.get<UnreadNotificationCountResponse>('/unread-count');

  return response.data.data.unreadCount;
}

export async function markNotificationAsRead(
  notificationId: string,
): Promise<MarkNotificationAsReadResponse> {
  const response = await api.patch<MarkNotificationAsReadResponse>(
    `/${encodeURIComponent(notificationId)}/read`,
  );

  return response.data;
}