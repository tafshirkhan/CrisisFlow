
import {
  AlertCircle,
  CalendarDays,
  MapPin,
  RefreshCw,
  Users,
} from 'lucide-react';

import type {
  ResponderAssignmentsResponse,
  ResponderIncident,
} from '../types/responderWorkload.types';

interface MyActiveAssignmentsProps {
  data: ResponderAssignmentsResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

function getPriorityStyles(priority: string) {
  switch (priority.toUpperCase()) {
    case 'CRITICAL':
      return 'bg-red-100 text-red-800';

    case 'HIGH':
      return 'bg-orange-100 text-orange-800';

    case 'MEDIUM':
      return 'bg-yellow-100 text-yellow-800';

    case 'LOW':
      return 'bg-green-100 text-green-800';

    default:
      return 'bg-slate-100 text-slate-700';
  }
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable';
  }

  return new Intl.DateTimeFormat('en-IE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsedDate);
}

function IncidentDetails({
  incident,
}: {
  incident: ResponderIncident;
}) {
  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${getPriorityStyles(
            incident.priority,
          )}`}
        >
          {incident.priority}
        </span>

        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
          {incident.status.replaceAll('_', ' ')}
        </span>
      </div>

      <h4 className="mt-3 text-base font-bold text-slate-900">
        {incident.type.replaceAll('_', ' ')}
      </h4>

      <p className="mt-1 text-sm leading-6 text-slate-600">
        {incident.description}
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-slate-600 sm:grid-cols-2">
        <div className="flex items-start gap-2">
          <MapPin size={17} className="mt-0.5 shrink-0 text-slate-400" />
          <span>
            {incident.address || 'Location unavailable'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Users size={17} className="shrink-0 text-slate-400" />
          <span>
            {incident.people_affected} people affected
          </span>
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        Reported: {formatDate(incident.created_at)}
      </p>
    </div>
  );
}

export default function MyActiveAssignments({
  data,
  loading,
  error,
  refetch,
}: MyActiveAssignmentsProps) {
  if (loading) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 text-slate-500">
          <RefreshCw size={18} className="animate-spin" />
          <span className="text-sm">
            Loading your active assignments...
          </span>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <AlertCircle size={20} className="mt-0.5 text-red-600" />

          <div className="flex-1">
            <h3 className="font-semibold text-slate-900">
              Unable to load assignments
            </h3>

            <p className="mt-1 text-sm text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={refetch}
              className="mt-3 text-sm font-semibold text-blue-700 hover:text-blue-900"
            >
              Try again
            </button>
          </div>
        </div>
      </section>
    );
  }

  const assignments = data?.assignments ?? [];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            My Active Assignments
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Incidents currently assigned to you.
          </p>
        </div>

        <span className="inline-flex w-fit items-center rounded-full bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700">
          {data?.count ?? 0} Active
        </span>
      </div>

      {assignments.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center">
          <AlertCircle
            size={28}
            className="mx-auto text-slate-400"
          />

          <h4 className="mt-3 font-semibold text-slate-800">
            No active assignments
          </h4>

          <p className="mt-1 text-sm text-slate-500">
            You currently have no incidents assigned to you.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {assignments.map((assignment) => (
            <article
              key={assignment.id}
              className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-200"
            >
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <p className="text-sm font-bold text-blue-700">
                  {assignment.incident?.reference_number ??
                    assignment.incident_id}
                </p>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <CalendarDays size={15} />

                  <span>
                    Assigned: {formatDate(assignment.assigned_at)}
                  </span>
                </div>
              </div>

              {assignment.incident ? (
                <IncidentDetails
                  incident={assignment.incident}
                />
              ) : (
                <p className="mt-3 text-sm text-slate-500">
                  Incident details are currently unavailable.
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}