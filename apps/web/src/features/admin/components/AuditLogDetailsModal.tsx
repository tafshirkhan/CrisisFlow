//It displays the selected audit event, including its previous and updated values, in a modal.
import type { AuditLog } from '../types/audit.types';

interface AuditLogDetailsModalProps {
  log: AuditLog;
  actorName: string;
  entityReference: string;
  onClose: () => void;
}

export default function AuditLogDetailsModal({
  log,
  actorName,
  entityReference,
  onClose,
}: AuditLogDetailsModalProps) {
  function formatValues(
    values: Record<string, unknown> | null,
  ) {
    if (!values || Object.keys(values).length === 0) {
      return 'No recorded changes';
    }

    return JSON.stringify(values, null, 2);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">

        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            Audit Log Details
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">Action</p>
            <p className="font-medium text-gray-900">{log.action}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Performed by</p>
            <p className="font-medium text-gray-900">
              {actorName}
              {log.actor_role ? ` (${log.actor_role})` : ''}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Date and time</p>
            <p className="font-medium text-gray-900">
              {new Date(log.created_at).toLocaleString()}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Entity type</p>
            <p className="font-medium text-gray-900">
              {log.entity_type}
            </p>
          </div>

          <div className="sm:col-span-2">
            <p className="text-sm text-gray-500">Entity reference</p>
            <p className="break-all font-mono text-sm text-gray-800">
              {entityReference}
            </p>
            <p className="mt-2 text-xs text-gray-500">
                Internal ID: {log.entity_id}
            </p>
          </div>

          <div className="sm:col-span-2">
            <p className="text-sm text-gray-500">Description</p>
            <p className="text-sm text-gray-800">
              {log.description ?? 'No description available'}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">

          <div>
            <h3 className="mb-2 font-semibold text-gray-900">
              Previous Values
            </h3>

            <pre className="max-h-72 overflow-auto rounded-lg bg-red-50 p-4 text-xs text-gray-800">
              {formatValues(log.old_values)}
            </pre>
          </div>

          <div>
            <h3 className="mb-2 font-semibold text-gray-900">
              Updated Values
            </h3>

            <pre className="max-h-72 overflow-auto rounded-lg bg-green-50 p-4 text-xs text-gray-800">
              {formatValues(log.new_values)}
            </pre>
          </div>

        </div>

        <div className="mt-6 border-t border-gray-200 pt-4">
          <h3 className="mb-3 font-semibold text-gray-900">
            Request Information
          </h3>

          <p className="text-sm text-gray-500">IP Address</p>
          <p className="mb-3 text-sm text-gray-800">
            {log.ip_address ?? 'Not available'}
          </p>

          <p className="text-sm text-gray-500">User Agent</p>
          <p className="break-all text-sm text-gray-800">
            {log.user_agent ?? 'Not available'}
          </p>
        </div>

        <div className="mt-6 flex justify-end">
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
