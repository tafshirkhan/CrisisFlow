
import { Activity, CheckCircle2, CircleOff, Loader2 } from 'lucide-react';

import { useResponderAvailability } from '../hooks/useResponderAvailability';

export default function ResponderAvailability() {
  const {
    isAvailable,
    loading,
    updating,
    error,
    updateAvailability,
    refetch,
  } = useResponderAvailability();

  if (loading) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 text-slate-500">
          <Loader2 size={20} className="animate-spin" />
          <span className="text-sm">Loading your availability...</span>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Activity size={20} className="text-blue-700" />

            <h3 className="text-lg font-bold text-slate-900">
              Responder Availability
            </h3>
          </div>

          <p className="mt-2 text-sm text-slate-500">
            Manage whether dispatchers can assign new incidents to you.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isAvailable ? (
            <CheckCircle2 size={22} className="text-green-600" />
          ) : (
            <CircleOff size={22} className="text-slate-400" />
          )}

          <div>
            <p className="text-xs font-medium text-slate-500">
              Current status
            </p>

            <p
              className={`text-sm font-bold ${
                isAvailable ? 'text-green-700' : 'text-slate-600'
              }`}
            >
              {isAvailable ? 'Available' : 'Unavailable'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          {isAvailable
            ? 'You can receive new incident assignments.'
            : 'You will not receive new incident assignments.'}
        </p>

        <button
          type="button"
          disabled={updating}
          onClick={() => void updateAvailability(!isAvailable)}
          className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
            isAvailable
              ? 'bg-slate-600 hover:bg-slate-700'
              : 'bg-green-700 hover:bg-green-800'
          }`}
        >
          {updating && (
            <Loader2 size={16} className="animate-spin" />
          )}

          {updating
            ? 'Updating...'
            : isAvailable
              ? 'Go Unavailable'
              : 'Go Available'}
        </button>
      </div>

      {error && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50 p-3">
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={() => void refetch()}
            className="text-sm font-semibold text-red-700 hover:text-red-900"
          >
            Retry
          </button>
        </div>
      )}
    </section>
  );
}
