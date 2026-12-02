
import { Activity, CheckCircle2 } from 'lucide-react';

import type { DashboardStats as DashboardStatsData } from '../api/dashboardApi';

interface ResponseOverviewProps {
  stats: DashboardStatsData | null;
  loading: boolean;
  error: string | null;
}

export default function ResponseOverview({
  stats,
  loading,
  error,
}: ResponseOverviewProps) {
  const total = stats?.totalIncidents ?? 0;
  const overview = stats?.responseOverview;

  const items = [
    {
      label: 'Reported',
      count: overview?.reported ?? 0,
      color: 'bg-slate-400',
    },
    {
      label: 'Under review',
      count: overview?.underReview ?? 0,
      color: 'bg-blue-500',
    },
    {
      label: 'Dispatched',
      count: overview?.dispatched ?? 0,
      color: 'bg-violet-500',
    },
    {
      label: 'Resolved',
      count: overview?.resolved ?? 0,
      color: 'bg-emerald-500',
    },
  ];

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold">Response overview</h3>
          <p className="mt-1 text-xs text-slate-500">
            Current operational snapshot
          </p>
        </div>

        <Activity size={19} className="text-blue-700" />
      </div>

      {loading ? (
        <div className="mt-6 py-8 text-center text-sm text-slate-500">
          Loading response overview...
        </div>
      ) : error ? (
        <div className="mt-6 py-8 text-center text-sm text-red-600">
          {error}
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {items.map((item) => {
            const width =
              total > 0
                ? Math.min((item.count / total) * 100, 100)
                : 0;

            return (
              <div key={item.label}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-600">
                    {item.label}
                  </span>

                  <span className="font-semibold">
                    {item.count}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                    style={{ width: `${width}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 flex items-start gap-3 rounded-xl bg-blue-50 p-3.5">
        <CheckCircle2
          size={18}
          className="mt-0.5 shrink-0 text-blue-700"
        />

        <div>
          <p className="text-sm font-semibold text-blue-900">
            Operations snapshot
          </p>

          <p className="mt-1 text-xs leading-5 text-blue-800/75">
            Live incident statistics from the Incident Service.
          </p>
        </div>
      </div>
    </article>
  );
}