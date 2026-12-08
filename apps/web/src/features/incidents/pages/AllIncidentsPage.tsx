
import { useEffect, useState } from 'react';
import { Search, RefreshCw } from 'lucide-react';

import IncidentTable from '../components/IncidentTable';
import { getIncidents, getIncidentByReferenceNumber, } from '../api/incidentApi';
import type { CreatedIncident } from '../types/incidentApi.types';
import type { Incident } from '../../../types/app.types';
import IncidentHistoryTimeline from '../components/IncidentHistoryTimeline';
import UpdateIncidentStatusModal from '../components/UpdateIncidentStatusModal';

import {
  priorityStyles,
  statusStyles,
} from '../../../constants/dashboard';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';

export default function AllIncidentsPage() {
  const pageSize = 10;
  const [searchParams, setSearchParams] = useSearchParams();
  

  const [incidents, setIncidents] = useState<CreatedIncident[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<CreatedIncident | null>(null);
  const [focusedIncident, setFocusedIncident] = useState<CreatedIncident | null>(null);
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState<Incident['priority'] | 'All'>('All');
  const [status, setStatus] = useState<CreatedIncident['status'] | 'All'>('All');
  const [page, setPage] = useState(1);
  const [totalIncidents, setTotalIncidents] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [incidentToUpdate, setIncidentToUpdate] = useState<CreatedIncident | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadIncidents() {
      try {
        setLoading(true);
        setError(null);

        const response = await getIncidents({
          limit: pageSize,
          offset: (page - 1) * pageSize,
          priority: priority === 'All' ? undefined : priority,
          status: status === 'All' ? undefined : status,
        });

        if (cancelled) return;

        setIncidents(response.data);
        setTotalIncidents(response.pagination.total);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Failed to load incidents.',
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadIncidents();

    return () => {
      cancelled = true;
    };
  }, [page, priority, status, refreshKey]);

  useEffect(() => {
  const referenceValue = searchParams.get('reference');
  const notificationType = searchParams.get('notificationType');

  if (referenceValue === null || referenceValue.trim() === '') {
    return;
  }

  const reference = referenceValue.trim();
  let cancelled = false;

  async function openNotifiedIncident() {
    try {
      const incident = await getIncidentByReferenceNumber(reference);

      if (cancelled) return;

      if (notificationType === 'NEW_INCIDENT') {
        setFocusedIncident(incident);
        setSelectedIncident(null);
        setSearch('');
      } else if (notificationType === 'STATUS_UPDATED') {
        setSelectedIncident(incident);
        setFocusedIncident(null);
      } else {
        setSelectedIncident(incident);
      }
    } catch (error) {
      console.error('Unable to open notified incident:', error);

      if (!cancelled) {
        toast.error('Unable to find the incident from this notification.');
      }
    } finally {
      if (!cancelled) {
        setSearchParams(
          (current) => {
            const next = new URLSearchParams(current);
            next.delete('reference');
            next.delete('notificationType');
            return next;
          },
          { replace: true },
        );
      }
    }
  }

  void openNotifiedIncident();

  return () => {
    cancelled = true;
  };
}, [searchParams, setSearchParams]);

  const visibleIncidents = incidents.filter((incident) => {
    const searchableText = [
      incident.reference_number,
      incident.description,
      incident.address ?? '',
      incident.type,
    ].join(' ').toLowerCase();

    return searchableText.includes(search.toLowerCase());
  });

  return (
  <>
    {focusedIncident && (
      <section className="rounded-2xl border border-blue-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-sm font-semibold text-blue-600">
              New Incident Report
            </p>

            <h2 className="mt-2 text-xl font-bold text-slate-900">
              {focusedIncident.reference_number}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {focusedIncident.type.replaceAll('_', ' ')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setFocusedIncident(null)}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back to all incidents
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Priority</p>
            <p className="mt-1 font-semibold text-slate-900">
              {focusedIncident.priority}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Current Status</p>
            <p className="mt-1 font-semibold text-slate-900">
              {focusedIncident.status.replaceAll('_', ' ')}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Reported Location</p>
            <p className="mt-1 font-semibold text-slate-900">
              {focusedIncident.address || 'Location unavailable'}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">People Affected</p>
            <p className="mt-1 font-semibold text-slate-900">
              {focusedIncident.people_affected}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <h3 className="text-sm font-semibold text-slate-700">
            Incident Description
          </h3>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
            {focusedIncident.description}
          </p>
        </div>
      </section>
    )}

    <section className={`space-y-6 ${focusedIncident ? 'hidden' : ''}`}>
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          All Incidents
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          View and manage all reported emergencies.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-bold text-slate-900">
              Incident records
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {totalIncidents} incidents recorded
            </p>
          </div>

          <button
            type="button"
            onClick={() => setRefreshKey((current) => current + 1)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        <div className="flex flex-col gap-3 p-5 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search reference, description or location..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={priority}
            onChange={(event) => {
              setPage(1);
              setPriority(event.target.value as Incident['priority'] | 'All');
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
            aria-label="Filter by priority"
          >
            <option value="All">All priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <select
                value={status}
                onChange={(event) => {
                    setPage(1);
                    setStatus(
                    event.target.value as CreatedIncident['status'] | 'All',
                    );
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
                aria-label="Filter by status"
                >
                <option value="All">All statuses</option>
                <option value="REPORTED">Reported</option>
                <option value="RECEIVED">Received</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="VERIFIED">Verified</option>
                <option value="PRIORITISED">Prioritised</option>
                <option value="DISPATCHING">Dispatching</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
                <option value="REJECTED">Rejected</option>
                <option value="CANCELLED">Cancelled</option>
                <option value="DUPLICATE">Duplicate</option>
        </select>
        </div>

        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500">
            Loading incidents...
          </div>
        ) : error ? (
          <div className="px-6 py-12 text-center text-sm text-red-600">
            {error}
          </div>
        ) : (
          <IncidentTable
            incidents={visibleIncidents}
            priorityStyles={priorityStyles}
            statusStyles={statusStyles}
            onViewHistory={(incident) => setSelectedIncident(incident)}
            onUpdateStatus={(incident) => setIncidentToUpdate(incident)}
          />
        )}

        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Showing {totalIncidents === 0 ? 0 : (page - 1) * pageSize + 1}
            {'–'}
            {Math.min(page * pageSize, totalIncidents)}
            {' of '}
            {totalIncidents} incidents
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page === 1 || loading}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-slate-600">
              Page {page} of {Math.max(1, Math.ceil(totalIncidents / pageSize))}
            </span>

            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={loading || page * pageSize >= totalIncidents}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </section>
    {selectedIncident && (
      <IncidentHistoryTimeline
        incidentId={selectedIncident.id}
        referenceNumber={selectedIncident.reference_number}
        onClose={() => setSelectedIncident(null)}
      />
    )}

    {incidentToUpdate && (
      <UpdateIncidentStatusModal
        incident={incidentToUpdate}
        onClose={() => setIncidentToUpdate(null)}
        onUpdated={(updatedIncident) => {
          setIncidents((current) =>
            current.map((incident) =>
              incident.id === updatedIncident.id
                ? updatedIncident
                : incident,
            ),
          );

          setIncidentToUpdate(null);
        }}
      />
    )}
  </>
  );
}
