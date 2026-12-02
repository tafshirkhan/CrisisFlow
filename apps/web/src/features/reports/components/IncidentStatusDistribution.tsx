
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ReportsAnalytics } from '../types/reports.types.js';

interface IncidentStatusDistributionProps {
  data: ReportsAnalytics['statusDistribution'];
  loading: boolean;
}

function formatStatus(status: string): string {
  return status
    .split('_')
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ');
}

export default function IncidentStatusDistribution({
  data,
  loading,
}: IncidentStatusDistributionProps) {
  const chartData = data.map((item) => ({
    name: formatStatus(item.status),
    total: item.total,
  }));

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h3 className="text-base font-semibold text-gray-900">
          Incident status distribution
        </h3>
        <p className="mt-1 text-xs text-gray-500">
          Breakdown of incidents by their current status
        </p>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center text-sm text-gray-500">
          Loading status distribution...
        </div>
      ) : chartData.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-gray-500">
          No status data available for this reporting period.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />

            <XAxis
              type="number"
              allowDecimals={false}
              tick={{ fontSize: 12 }}
            />

            <YAxis
              type="category"
              dataKey="name"
              width={110}
              tick={{ fontSize: 12 }}
            />

            <Tooltip />

            <Bar
              dataKey="total"
              name="Incidents"
              fill="#3B82F6"
              radius={[0, 5, 5, 0]}
              barSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </article>
  );
}