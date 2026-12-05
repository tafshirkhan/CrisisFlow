
import { useMemo, useState, useEffect } from 'react';
import { RefreshCw, Search, ShieldCheck } from 'lucide-react';
import { useUsers } from '../hooks/useUsers';
import { useAuditLogs } from '../hooks/useAuditLogs';
import AuditLogDetailsModal from '../components/AuditLogDetailsModal';
import type { AuditLog } from '../types/audit.types';
import { getIncidents } from '../../incidents/api/incidentApi';
import type { CreatedIncident } from '../../incidents/types/incidentApi.types';

export default function AuditLogsPage() {
  const {
    auditLogs,
    loading,
    error,
    refreshAuditLogs,
  } = useAuditLogs();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAction, setSelectedAction] = useState('ALL');
  const [selectedEntity, setSelectedEntity] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const { users } = useUsers();

  const [incidents, setIncidents] = useState<CreatedIncident[]>([]);
  const [,setIncidentsLoading] = useState(true);

  //This loads the incident reference numbers and keeps the original UUIDs available for matching.
  useEffect(() => {
    let isMounted = true;

    async function fetchAllIncidents() {
        try {
        const allIncidents: CreatedIncident[] = [];
        let offset = 0;
        const limit = 100;
        let hasMore = true;

        while (hasMore) {
            const response = await getIncidents({ limit, offset });

            allIncidents.push(...response.data);

            hasMore = response.pagination.hasMore;
            offset += limit;
        }

        if (isMounted) {
            setIncidents(allIncidents);
        }
        } catch (error) {
        console.error('Failed to fetch incidents for audit logs:', error);
        } finally {
        if (isMounted) {
            setIncidentsLoading(false);
        }
        }
  }

  void fetchAllIncidents();

  return () => {
    isMounted = false;
  };
  }, []);

  //userLookup is a JavaScript Map that allows us to find a user's details using their UUID
  const userLookup = useMemo(
  () => new Map(users.map((user) => [user.id, user])),
  [users],
  );

  //useMemo is a React Hook used to memoize (cache) a calculated value.
  const incidentLookup = useMemo(
    () =>
        new Map(
        incidents.map((incident) => [
            incident.id,
            incident.reference_number,
        ]),
        ),
    [incidents],
    );

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      const search = searchTerm.toLowerCase();

    const user = log.actor_id
    ? userLookup.get(log.actor_id)
    : undefined;

    const incidentReference =
    incidentLookup.get(log.entity_id);

    const matchesSearch =
    log.entity_id.toLowerCase().includes(search) ||
    (incidentReference ?? '').toLowerCase().includes(search) ||
    (log.actor_id ?? '').toLowerCase().includes(search) ||
    (user?.full_name ?? '').toLowerCase().includes(search) ||
    (user?.email ?? '').toLowerCase().includes(search) ||
    log.action.toLowerCase().includes(search);

      const matchesAction =
        selectedAction === 'ALL' ||
        log.action === selectedAction;

      const matchesEntity =
        selectedEntity === 'ALL' ||
        log.entity_type === selectedEntity;

      const eventDate = new Date(log.created_at);
      const matchesStart =
        !startDate ||
        eventDate >= new Date(`${startDate}T00:00:00`);

      const matchesEnd =
        !endDate ||
        eventDate <= new Date(`${endDate}T23:59:59.999`);

      return (
        matchesSearch &&
        matchesAction &&
        matchesEntity &&
        matchesStart &&
        matchesEnd
      );
    });
  }, [
    auditLogs,
    searchTerm,
    selectedAction,
    selectedEntity,
    startDate,
    endDate,
  ]);

  const actions = [
    ...new Set(auditLogs.map((log) => log.action)),
  ];

  const entityTypes = [
    ...new Set(auditLogs.map((log) => log.entity_type)),
  ];

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Audit Logs
            </h2>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Monitor and review all system audit events.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refreshAuditLogs()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total Events</p>
          <p className="mt-3 text-2xl font-bold text-gray-900">
            {auditLogs.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Incident Events</p>
          <p className="mt-3 text-2xl font-bold text-blue-600">
            {auditLogs.filter(
              (log) => log.entity_type === 'INCIDENT',
            ).length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Unique Actions</p>
          <p className="mt-3 text-2xl font-bold text-purple-600">
            {actions.length}
          </p>
        </div>
      </div>

      {/* Search and filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">

        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />

          <input
            type="text"
            placeholder="Search incident reference, user ID or action..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <select
            value={selectedAction}
            onChange={(event) => setSelectedAction(event.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="ALL">All Actions</option>
            {actions.map((action) => (
              <option key={action} value={action}>
                {action}
              </option>
            ))}
          </select>

          <select
            value={selectedEntity}
            onChange={(event) => setSelectedEntity(event.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="ALL">All Entity Types</option>
            {entityTypes.map((entity) => (
              <option key={entity} value={entity}>
                {entity}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            aria-label="Start date"
          />

          <input
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            min={startDate || undefined}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            aria-label="End date"
          />

        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            type="button"
            onClick={() => void refreshAuditLogs()}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Audit table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

        <div className="border-b border-gray-200 px-5 py-4">
          <h3 className="font-semibold text-gray-900">
            System Activity
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {filteredLogs.length} events found
          </p>
        </div>

        {loading && auditLogs.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading audit logs...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            No audit events found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">

              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3">Date & Time</th>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Entity</th>
                  <th className="px-5 py-3">Reference Number</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    onClick={() => setSelectedLog(log)}
                    className="cursor-pointer hover:bg-blue-50">

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                      {new Date(log.created_at).toLocaleString()}
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {log.actor_id
                        ? userLookup.get(log.actor_id)?.full_name ?? 'Unknown User'
                        : 'System'}
                    </td>

                    <td className="px-5 py-4">
                      {log.actor_role ?? '-'}
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-900">
                      {log.action}
                    </td>

                    <td className="px-5 py-4">
                      {log.entity_type}
                    </td>

                    <td className="px-5 py-4 font-mono text-xs text-gray-600">
                      {log.entity_type === 'INCIDENT'
                        ? incidentLookup.get(log.entity_id) ?? 'Unknown'
                        : log.entity_id}
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </div>

      {selectedLog && (
        <AuditLogDetailsModal
            log={selectedLog}
            actorName={
            selectedLog.actor_id
                ? userLookup.get(selectedLog.actor_id)?.full_name ??
                selectedLog.actor_id
                : 'System'
            }
            entityReference={
            selectedLog.entity_type === 'INCIDENT'
                ? incidentLookup.get(selectedLog.entity_id) ??
                selectedLog.entity_id
                : selectedLog.entity_id
            }
            onClose={() => setSelectedLog(null)}
        />
        )}
    </div>
  );
}
