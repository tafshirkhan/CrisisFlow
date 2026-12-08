import { useCallback, useEffect, useState } from 'react';

import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
} from '../api/notificationApi';

import type { Notification } from '../types/notification.types';

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshUnreadCount = useCallback(async () => {
    try {
      const count = await getUnreadNotificationCount();
      setUnreadCount(count);
    } catch (error) {
      console.error('Unable to refresh unread notification count:', error);
    }
  }, []);

  const refreshNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [notificationsResponse, count] = await Promise.all([
        getNotifications(20, 0),
        getUnreadNotificationCount(),
      ]);

      setNotifications(notificationsResponse.data);
      setUnreadCount(count);
    } catch (error) {
      console.error('Unable to load notifications:', error);
      setError('Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  const markAsRead = useCallback(
    async (notificationId: string) => {
      const notification = notifications.find(
        (item) => item.id === notificationId,
      );

      await markNotificationAsRead(notificationId);

      if (notification && !notification.is_read) {
        setNotifications((current) =>
          current.map((item) =>
            item.id === notificationId
              ? {
                  ...item,
                  is_read: true,
                  read_at: new Date().toISOString(),
                }
              : item,
          ),
        );

        setUnreadCount((current) => Math.max(0, current - 1));
      }
    },
    [notifications],
  );

  useEffect(() => {
    void refreshNotifications();

    const intervalId = window.setInterval(() => {
      void refreshUnreadCount();
    }, 30_000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [refreshNotifications, refreshUnreadCount]);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    refreshNotifications,
    refreshUnreadCount,
    markAsRead,
  };
}