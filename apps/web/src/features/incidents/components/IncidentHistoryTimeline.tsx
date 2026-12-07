
import { useEffect, useState } from 'react';
import {
  Clock,
  History,
  RefreshCw,
  User,
  X,
} from 'lucide-react';

import { getIncidentHistory } from '../api/incidentHistoryApi';
import type { AuditLog } from '../../admin/types/audit.types';
import { getUsersByIds } from '../../admin/api/adminApi';

interface IncidentHistoryTimelineProps {
  incidentId: string;
  referenceNumber: string;
  onClose: () => void;
  enableActorLookup?: boolean;
}

function formatAction(action: string): string {
  return action
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function IncidentHistoryTimeline({
  incidentId,
  referenceNumber,
  onClose,
  enableActorLookup = true,
}: IncidentHistoryTimelineProps) {
  const [history, setHistory] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [actorNames, setActorNames] = useState<Record<string, string>>({});

  async function fetchHistory() {
  try {
    setLoading(true);
    setError(null);

    const events = await getIncidentHistory(incidentId);

    // Display oldest events first.
    const sortedEvents = [...events].sort(
      (a, b) =>
        new Date(a.created_at).getTime() -
        new Date(b.created_at).getTime(),
    );

    // Retrieve names only for users who appear in this history.
    const actorIds = [
      ...new Set(
        sortedEvents
          .map((event) => event.actor_id)
          .filter((id): id is string => Boolean(id)),
      ),
    ];

    setActorNames({});

    if (actorIds.length > 0 && enableActorLookup) {
      try {
        const users = await getUsersByIds(actorIds);

        const nameMap: Record<string, string> = {};

        users.forEach((user) => {
          nameMap[user.id] = user.full_name;
        });

        setActorNames(nameMap);
      } catch (lookupError) {
        console.error('Failed to retrieve audit actor names:', lookupError);
      }
    }

    setHistory(sortedEvents);
  } catch (err) {
    console.error('Failed to fetch incident history:', err);
    setError('Unable to load incident history. Please try again.');
  } finally {
    setLoading(false);
  }
}

  useEffect(() => {
    void fetchHistory();
  }, [incidentId]);

  function getActorName(log: AuditLog): string {
    if (!log.actor_id) return 'System';

    return actorNames[log.actor_id] ?? 'Unknown User';
  }

  function formatValues(values: Record<string, unknown> | null) {
    if (!values || Object.keys(values).length === 0) {
      return null;
    }

    return JSON.stringify(values, null, 2);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2">
              <History className="h-5 w-5 text-blue-600" />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Incident History
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {referenceNumber}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            aria-label="Close incident history"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6">

          {loading ? (
            <div className="py-12 text-center text-sm text-gray-500">
              Loading incident history...
            </div>
          ) : error ? (
            <div className="py-12 text-center">
              <p className="text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={() => void fetchHistory()}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
              >
                <RefreshCw size={14} />
                Try again
              </button>
            </div>
          ) : history.length === 0 ? (
            <div className="py-12 text-center">
              <History className="mx-auto h-10 w-10 text-gray-300" />

              <p className="mt-3 text-sm font-medium text-gray-700">
                No history available
              </p>

              <p className="mt-1 text-xs text-gray-500">
                No audit events have been recorded for this incident.
              </p>
            </div>
          ) : (
            <div className="space-y-6">

              <div className="text-sm text-gray-500">
                {history.length} recorded events
              </div>

              <div className="relative space-y-8 border-l-2 border-blue-100 pl-6">

                {history.map((log) => (
                  <div key={log.id} className="relative">

                    <div className="absolute -left-[33px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-blue-500 bg-white" />

                    <div className="rounded-xl border border-gray-200 p-4">

                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">

                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {formatAction(log.action)}
                          </h3>

                          <p className="mt-1 text-sm text-gray-600">
                            {log.description ?? 'No description available'}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 whitespace-nowrap text-xs text-gray-500">
                          <Clock size={13} />
                          {new Date(log.created_at).toLocaleString()}
                        </div>

                      </div>

                      <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                        <User size={15} />

                        <span className="font-medium text-gray-800">
                          {getActorName(log)}
                        </span>

                        <span className="text-xs text-gray-500">
                          ({log.actor_role ?? 'Unknown role'})
                        </span>
                      </div>

                      {(log.old_values || log.new_values) && (
                        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">

                          {log.old_values && (
                            <div>
                              <p className="mb-2 text-xs font-semibold text-gray-600">
                                Previous Values
                              </p>

                              <pre className="overflow-x-auto rounded-lg bg-red-50 p-3 text-xs text-gray-700">
                                {formatValues(log.old_values)}
                              </pre>
                            </div>
                          )}

                          {log.new_values && (
                            <div>
                              <p className="mb-2 text-xs font-semibold text-gray-600">
                                Updated Values
                              </p>

                              <pre className="overflow-x-auto rounded-lg bg-green-50 p-3 text-xs text-gray-700">
                                {formatValues(log.new_values)}
                              </pre>
                            </div>
                          )}

                        </div>
                      )}

                    </div>
                  </div>
                ))}

              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-gray-200 p-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
