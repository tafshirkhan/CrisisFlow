
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { ReportsAnalytics } from '../types/reports.types.js';

interface IncidentTrendsProps {
  data: ReportsAnalytics['trends'];
  loading: boolean;
}

export default function IncidentTrends({
  data,
  loading,
}: IncidentTrendsProps) {
  const chartData = data.map((item) => ({
    ...item,
    date: new Date(`${item.date}T00:00:00`).toLocaleDateString(
      'en-IE',
      {
        day: '2-digit',
        month: 'short',
      },
    ),
  }));

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <h3 className="font-bold text-slate-900">
          Incident trends
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Daily reported incidents during the selected period
        </p>
      </div>

      {loading ? (
        <div className="flex h-72 items-center justify-center text-sm text-slate-500">
          Loading incident trends...
        </div>
      ) : data.length === 0 ? (
        <div className="flex h-72 items-center justify-center text-sm text-slate-500">
          No incident data available for this period.
        </div>
      ) : (
        <div className="mt-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 10,
                right: 20,
                left: -15,
                bottom: 5,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip />

              <Line
                type="monotone"
                dataKey="total"
                name="Incidents"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </article>
  );
}

//X-axis: incident reporting dates.
//Y-axis: number of incidents reported.
//Line: daily incident volume.
//Tooltip: exact incident count for each date.