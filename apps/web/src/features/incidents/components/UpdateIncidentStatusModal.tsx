
import { useState } from 'react';
import { Loader2, RefreshCw, X } from 'lucide-react';
import { toast } from 'sonner';

import { updateIncidentStatus } from '../api/incidentApi';
import type {
  CreatedIncident,
  IncidentStatus,
} from '../types/incidentApi.types';

interface UpdateIncidentStatusModalProps {
  incident: CreatedIncident;
  onClose: () => void;
  onUpdated: (incident: CreatedIncident) => void;
}

const statusTransitions: Record<IncidentStatus, IncidentStatus[]> = {
  REPORTED: ['RECEIVED', 'UNDER_REVIEW', 'CANCELLED'],
  RECEIVED: ['UNDER_REVIEW', 'CANCELLED'],
  UNDER_REVIEW: ['VERIFIED', 'REJECTED', 'DUPLICATE'],
  VERIFIED: ['PRIORITISED'],
  PRIORITISED: ['DISPATCHING'],
  DISPATCHING: ['ASSIGNED'],
  ASSIGNED: ['DISPATCHED'],
  DISPATCHED: ['RESOLVED'],
  RESOLVED: ['CLOSED'],
  CLOSED: [],
  REJECTED: [],
  CANCELLED: [],
  DUPLICATE: [],
};

function formatStatus(status: string): string {
  return status
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function UpdateIncidentStatusModal({
  incident,
  onClose,
  onUpdated,
}: UpdateIncidentStatusModalProps) {
  const availableStatuses = statusTransitions[incident.status] ?? [];

  const [selectedStatus, setSelectedStatus] =
    useState<IncidentStatus | ''>(availableStatuses[0] ?? '');

  const [updating, setUpdating] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedStatus || updating) return;

    try {
      setUpdating(true);

      const updatedIncident = await updateIncidentStatus(
        incident.id,
        selectedStatus,
      );

      toast.success('Incident status updated successfully.');
      onUpdated(updatedIncident);
    } catch (error) {
      console.error('Failed to update incident status:', error);
      toast.error('Unable to update incident status. Please try again.');
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Update Incident Status
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {incident.reference_number}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={updating}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Current Status
            </label>
            <div className="rounded-lg bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-700">
              {formatStatus(incident.status)}
            </div>
          </div>

          {availableStatuses.length > 0 ? (
            <div>
              <label
                htmlFor="new-incident-status"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                New Status
              </label>

              <select
                id="new-incident-status"
                value={selectedStatus}
                onChange={(event) =>
                  setSelectedStatus(event.target.value as IncidentStatus)
                }
                required
                disabled={updating}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {availableStatuses.map((status) => (
                  <option key={status} value={status}>
                    {formatStatus(status)}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              No further status transitions are available for this incident.
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={updating}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!selectedStatus || updating}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {updating ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <RefreshCw size={15} />
                  Update Status
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
