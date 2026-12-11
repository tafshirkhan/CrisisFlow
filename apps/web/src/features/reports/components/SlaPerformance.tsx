
import type { ReportsAnalytics } from '../types/reports.types.js';

interface SlaPerformanceProps {
  data: ReportsAnalytics['slaPerformance'] | undefined;
  loading: boolean;
}

export default function SlaPerformance({
  data,
  loading,
}: SlaPerformanceProps) {
  const metrics = [
    {
      label: 'SLA Compliance',
      value:
      data?.complianceRate != null &&
      Number.isFinite(Number(data.complianceRate))
        ? `${Number(data.complianceRate).toFixed(1)}%`
        : '—',
      description: 'Dispatched within target',
    },
    {
      label: 'SLA Met',
      value: data?.slaMet ?? 0,
      description: 'Within response target',
    },
    {
      label: 'SLA Breached',
      value: data?.slaBreached ?? 0,
      description: 'Exceeded response target',
    },
    {
      label: 'Pending Dispatch',
      value: data?.pendingDispatch ?? 0,
      description: 'Awaiting dispatch',
    },
    {
      label: 'Overdue Pending',
      value: data?.overduePending ?? 0,
      description: 'Exceeded target without dispatch',
    },
  ];

  return (
    <section>
      <div className="mb-4">
        <h3 className="text-base font-semibold text-gray-900">
          SLA Performance
        </h3>
        <p className="mt-1 text-xs text-gray-500">
          Emergency response target compliance
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {metrics.map((metric) => (
          <article
            key={metric.label}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-500">{metric.label}</p>

            <p className="mt-3 text-2xl font-bold text-gray-900">
              {loading ? '...' : metric.value}
            </p>

            <p className="mt-2 text-xs text-gray-400">
              {metric.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}