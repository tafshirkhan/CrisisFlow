
import type { ReportsAnalytics } from '../types/reports.types.js';

interface ResponsePerformanceProps {
  data: ReportsAnalytics['responsePerformance'] | undefined;
  loading: boolean;
}

function formatMinutes(minutes: number | null): string {
  if (minutes === null) return '—';

  if (minutes < 60) {
    return `${minutes.toFixed(1)} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = Math.round(minutes % 60);

  return `${hours}h ${remainingMinutes}m`;
}

export default function ResponsePerformance({
  data,
  loading,
}: ResponsePerformanceProps) {
  const metrics = [
    {
      label: 'Average response time',
      value: data ? formatMinutes(data.averageResponseMinutes) : '—',
      description: 'Reported to dispatched',
    },
    {
      label: 'Average resolution time',
      value: data ? formatMinutes(data.averageResolutionMinutes) : '—',
      description: 'Reported to resolved',
    },
    {
      label: 'Total dispatched',
      value: data?.totalDispatched ?? 0,
      description: 'Incidents dispatched',
    },
    {
      label: 'Total resolved',
      value: data?.totalResolved ?? 0,
      description: 'Incidents resolved',
    },
  ];

  return (
    <section>
      <div className="mb-4">
        <h3 className="text-base font-semibold text-gray-900">
          Response Performance
        </h3>
        <p className="mt-1 text-xs text-gray-500">
          Emergency response and resolution metrics
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
