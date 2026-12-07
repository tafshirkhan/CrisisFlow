import { useEffect, useState } from 'react';
import {
  Activity,
  Clock,
  History,
  RefreshCw,
} from 'lucide-react';

import { useResponderAssignments } from '../hooks/useResponderAssignments';
import type { ResponderAssignment } from '../types/responderWorkload.types';

import IncidentHistoryTimeline from '../../incidents/components/IncidentHistoryTimeline';

function formatStatus(status: string): string {
  return status
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function ResponseUpdatesPage() {
  const {
    data,
    loading,
    error,
    fetchMyAssignments,
  } = useResponderAssignments();

  const [selectedAssignment, setSelectedAssignment] =
    useState<ResponderAssignment | null>(null);

  useEffect(() => {
    void fetchMyAssignments();
  }, []);

  const assignments = data?.assignments ?? [];

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <section>
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-3">
            <Activity className="h-6 w-6 text-blue-600" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Response Updates
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Review the activity history and updates of your assigned incidents.
            </p>
          </div>
        </div>
      </section>

      {/* Assignment Count */}
      {!loading && !error && (
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">
            Active assigned incidents
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-900">
            {assignments.length}
          </p>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="rounded-xl border border-gray-200 bg-white py-12 text-center">
          <RefreshCw className="mx-auto h-6 w-6 animate-spin text-blue-600" />

          <p className="mt-3 text-sm text-gray-500">
            Loading response updates...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-white p-6 text-center">
          <p className="text-sm text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => void fetchMyAssignments()}
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && assignments.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white py-12 text-center">
          <Activity className="mx-auto h-10 w-10 text-gray-300" />

          <h3 className="mt-3 font-semibold text-gray-800">
            No active assignments
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Response updates will appear here when an incident is assigned to you.
          </p>
        </div>
      )}

      {/* Assignment List */}
      {!loading && !error && assignments.length > 0 && (
        <div className="space-y-4">

          {assignments.map((assignment) => {
            const incident = assignment.incident;

            if (!incident) return null;

            return (
              <div
                key={assignment.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900">
                        {incident.reference_number}
                      </h3>

                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                        {formatStatus(assignment.status)}
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-medium text-gray-700">
                      {formatStatus(incident.type)}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {incident.description}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-gray-500">
                      <span>
                        Priority: {formatStatus(incident.priority)}
                      </span>

                      <span className="flex items-center gap-1">
                        <Clock size={13} />
                        Assigned: {new Date(
                          assignment.assigned_at,
                        ).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedAssignment(assignment)}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    <History size={16} />
                    View Response History
                  </button>

                </div>
              </div>
            );
          })}

        </div>
      )}

      {/* Incident History Timeline */}
      {selectedAssignment?.incident && (
        <IncidentHistoryTimeline
          incidentId={selectedAssignment.incident_id}
          referenceNumber={selectedAssignment.incident.reference_number}
          enableActorLookup={false}
          onClose={() => setSelectedAssignment(null)}
        />
      )}

    </div>
  );
}