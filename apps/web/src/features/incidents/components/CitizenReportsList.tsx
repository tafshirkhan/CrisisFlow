import { useEffect, useState } from 'react';
import { Eye, RefreshCw, Search } from 'lucide-react';

import { getIncidents } from '../api/incidentApi';

import type {
  CreatedIncident,
  IncidentStatus,
} from '../types/incidentApi.types';

interface CitizenReportsListProps {
  onSelectIncident: (referenceNumber: string) => void;
}

type StatusFilter = 'ALL' | IncidentStatus;

const statusOptions: { value: IncidentStatus; label: string }[] = [
  { value: 'REPORTED', label: 'Reported' },
  { value: 'RECEIVED', label: 'Received' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'VERIFIED', label: 'Verified' },
  { value: 'PRIORITISED', label: 'Prioritised' },
  { value: 'DISPATCHING', label: 'Dispatching' },
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'DISPATCHED', label: 'Dispatched' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'CLOSED', label: 'Closed' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'DUPLICATE', label: 'Duplicate' },
];

function formatLabel(value: string) {
  return value
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-IE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function getStatusStyle(status: IncidentStatus) {
  switch (status) {
    case 'RESOLVED':
    case 'CLOSED':
      return 'bg-green-100 text-green-700';

    case 'REJECTED':
    case 'CANCELLED':
      return 'bg-red-100 text-red-700';

    case 'DISPATCHED':
    case 'ASSIGNED':
    case 'DISPATCHING':
      return 'bg-blue-100 text-blue-700';

    case 'UNDER_REVIEW':
    case 'VERIFIED':
    case 'PRIORITISED':
      return 'bg-amber-100 text-amber-700';

    default:
      return 'bg-slate-100 text-slate-700';
  }
}

export default function CitizenReportsList({
  onSelectIncident,
}: CitizenReportsListProps) {
  const pageSize = 10;

  const [incidents, setIncidents] = useState<CreatedIncident[]>([]);
  const [totalIncidents, setTotalIncidents] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadMyReports() {
      try {
        setLoading(true);
        setError(null);

        const response = await getIncidents({
          limit: pageSize,
          offset: (page - 1) * pageSize,
          status: statusFilter === 'ALL' ? undefined : statusFilter,
        });

        if (cancelled) return;

        setIncidents(response.data);
        setTotalIncidents(response.pagination.total);
      } catch (error) {
        if (cancelled) return;

        console.error('Unable to load citizen reports:', error);
        setError('Unable to load your reported incidents.');
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadMyReports();

    return () => {
      cancelled = true;
    };
  }, [page, statusFilter, refreshKey]);

  const filteredIncidents = incidents.filter((incident) => {
    const searchableText = [
      incident.reference_number,
      incident.type,
      incident.description,
      incident.address ?? '',
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(search.toLowerCase());
  });

  const totalPages = Math.max(
    1,
    Math.ceil(totalIncidents / pageSize),
  );

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            My Reported Incidents
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            View and track emergencies you have reported.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700">
            {totalIncidents} Reports
          </span>

          <button
            type="button"
            onClick={() => setRefreshKey((current) => current + 1)}
            disabled={loading}
            aria-label="Refresh my reports"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : ''}
            />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search reference, description or location..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => {
            setPage(1);
            setStatusFilter(event.target.value as StatusFilter);
          }}
          aria-label="Filter reports by status"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
        >
          <option value="ALL">All statuses</option>

          {statusOptions.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
          Loading your reports...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-white px-6 py-12 text-center">
          <p className="text-sm text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => setRefreshKey((current) => current + 1)}
            className="mt-3 text-sm font-semibold text-blue-600"
          >
            Try again
          </button>
        </div>
      ) : filteredIncidents.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="font-semibold text-slate-700">
            {incidents.length === 0
              ? 'You have not reported any incidents yet.'
              : 'No reports match your search.'}
          </p>

          <p className="mt-2 text-sm text-slate-500">
            Your submitted incident reports will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredIncidents.map((incident) => (
            <article
              key={incident.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-900">
                      {incident.reference_number}
                    </h3>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        incident.status,
                      )}`}
                    >
                      {formatLabel(incident.status)}
                    </span>
                  </div>

                  <p className="mt-2 font-semibold text-slate-800">
                    {formatLabel(incident.type)}
                  </p>

                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-600">
                    {incident.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                    <span>
                      Priority: {formatLabel(incident.priority)}
                    </span>

                    <span>
                      {incident.address || 'Location unavailable'}
                    </span>

                    <span>
                      Reported: {formatDate(incident.created_at)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSelectIncident(incident.reference_number)
                  }
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
                >
                  <Eye size={16} />
                  View Details
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && totalIncidents > 0 && (
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Showing {Math.min((page - 1) * pageSize + 1, totalIncidents)}
            {' - '}
            {Math.min(page * pageSize, totalIncidents)}
            {' of '}
            {totalIncidents} reports
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page === 1}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-slate-600">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={page >= totalPages}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}