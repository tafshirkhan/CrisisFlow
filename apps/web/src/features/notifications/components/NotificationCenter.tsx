import { useEffect, useRef, useState } from 'react';
import { Bell, Check, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

import { useNotifications } from '../hooks/useNotifications';
import type { Notification } from '../types/notification.types';
import { useNavigate } from 'react-router-dom';
import type { Role } from '../../../types/app.types';

function formatNotificationDate(date: string): string {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat('en-IE', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(value);
}

function getNotificationTypeLabel(type: Notification['notification_type']) {
  const labels = {
    NEW_INCIDENT: 'New incident',
    INCIDENT_ASSIGNED: 'Assignment',
    STATUS_UPDATED: 'Status update',
    RESOLUTION_SUBMITTED: 'Resolution report',
    SYSTEM: 'System',
  };

  return labels[type];
}



export default function NotificationCenter({ role }: { role: Role }) {
  const navigate = useNavigate();

  
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    notifications,
    unreadCount,
    loading,
    error,
    refreshNotifications,
    markAsRead,
  } = useNotifications();

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  async function handleMarkAsRead(notificationId: string) {
    try {
      await markAsRead(notificationId);
      toast.success('Notification marked as read.');
    } catch (error) {
      console.error('Unable to mark notification as read:', error);
      toast.error('Unable to update notification.');
    }
  }

  function handleOpenIncident(notification: Notification) {
    const referenceNumber = notification.metadata.referenceNumber;
    if (
        !notification.related_incident_id ||
        typeof referenceNumber !== 'string' ||
        !referenceNumber.trim()
    ) {
        return;
    }

    setIsOpen(false);

    const params = new URLSearchParams({
        reference: referenceNumber.trim(),
    });

    if (role === 'Citizen') {
        navigate(`/citizen/reports?${params.toString()}`);
        return;
    }

    if (role === 'Responder') {
        params.set('menu', 'Assigned Incidents');
        navigate(`/?${params.toString()}`);
        return;
    }

    if (
        notification.notification_type === 'RESOLUTION_SUBMITTED' &&
        role === 'Dispatcher'
    ) {
        params.set('menu', 'Resolution Reports');

        if (notification.related_assignment_id) {
        params.set('assignmentId', notification.related_assignment_id);
        }

        navigate(`/?${params.toString()}`);
        return;
    }

    params.set('menu', 'All Incidents');
    params.set('notificationType', notification.notification_type);

    navigate(`/?${params.toString()}`);
}

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={isOpen}
        aria-controls="notification-panel"
        onClick={() => setIsOpen((current) => !current)}
        className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
      >
        <Bell size={20} />

        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          id="notification-panel"
          className="absolute right-0 top-full z-50 mt-3 w-[min(380px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Notifications
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {unreadCount} unread notification
                {unreadCount === 1 ? '' : 's'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void refreshNotifications()}
              disabled={loading}
              aria-label="Refresh notifications"
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? 'animate-spin' : ''}
              />
            </button>
          </div>

          <div className="max-h-[420px] overflow-y-auto">
            {loading && notifications.length === 0 && (
              <div className="px-4 py-10 text-center text-sm text-slate-500">
                Loading notifications...
              </div>
            )}

            {!loading && error && (
              <div className="px-4 py-8 text-center">
                <p className="text-sm text-red-600">{error}</p>
                <button
                  type="button"
                  onClick={() => void refreshNotifications()}
                  className="mt-3 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Try again
                </button>
              </div>
            )}

            {!loading && !error && notifications.length === 0 && (
              <div className="px-4 py-10 text-center">
                <Bell
                  size={28}
                  className="mx-auto text-slate-300"
                />
                <p className="mt-3 text-sm font-semibold text-slate-700">
                  You're all caught up!
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  New notifications will appear here.
                </p>
              </div>
            )}

            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`border-b border-slate-100 px-4 py-4 last:border-b-0 ${
                  notification.is_read ? 'bg-white' : 'bg-blue-50/60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                      notification.is_read
                        ? 'bg-slate-200'
                        : 'bg-blue-500'
                    }`}
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                        {getNotificationTypeLabel(
                          notification.notification_type,
                        )}
                      </span>

                      <span className="text-[10px] text-slate-400">
                        {formatNotificationDate(notification.created_at)}
                      </span>
                    </div>

                    <h3 className="mt-1 text-sm font-semibold text-slate-800">
                      {notification.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      {notification.message}
                    </p>

                    {notification.related_incident_id &&
                        typeof notification.metadata.referenceNumber === 'string' && (
                            <button
                            type="button"
                            onClick={() => handleOpenIncident(notification)}
                            className="mt-2 text-xs font-semibold text-blue-600 hover:text-blue-800"
                            >
                            Open incident →
                            </button>
                    )}

                    {!notification.is_read && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleMarkAsRead(notification.id)
                        }
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                      >
                        <Check size={13} />
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
            <p className="text-center text-[11px] text-slate-400">
              Showing your latest {notifications.length} notifications
            </p>
          </div>
        </div>
      )}
    </div>
  );
}