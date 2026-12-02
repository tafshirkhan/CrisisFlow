
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

import type { ReportsAnalytics } from '../types/reports.types.js';

interface IncidentDistributionProps {
  data: ReportsAnalytics | null;
  loading: boolean;
}

const priorityColors: Record<string, string> = {
  CRITICAL: '#dc2626',
  HIGH: '#f97316',
  MEDIUM: '#eab308',
  LOW: '#16a34a',
};

const formatLabel = (value: string) =>
  value
    .split('_')
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ');

export default function IncidentDistribution({
  data,
  loading,
}: IncidentDistributionProps) {
  const typeData = data?.typeDistribution.map((item) => ({
    name: formatLabel(item.type),
    value: item.total,
  })) ?? [];

  const priorityData = data?.priorityDistribution.map((item) => ({
    name: formatLabel(item.priority),
    value: item.total,
    color: priorityColors[item.priority] ?? '#64748b',
  })) ?? [];

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="font-bold text-slate-900">
        Incident distribution
      </h3>

      <p className="mt-1 text-xs text-slate-500">
        Breakdown by emergency type and priority
      </p>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center text-sm text-slate-500">
          Loading incident distribution...
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2">
          {/* Incident types */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-slate-700">
              Emergency types
            </h4>

            {typeData.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-400">
                No incident data available.
              </p>
            ) : (
              <>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={typeData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={75}
                        label={({ name, percent }) =>
                          `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`
                        }
                      >
                        {typeData.map((item, index) => (
                          <Cell
                            key={item.name}
                            fill={`hsl(${index * 43}, 65%, 50%)`}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-3 space-y-2">
                  {typeData.map((item) => (
                    <div
                      key={item.name}
                      className="flex justify-between text-sm"
                    >
                      <span className="text-slate-600">
                        {item.name}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Priority distribution */}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-slate-700">
              Priority levels
            </h4>

            {priorityData.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-400">
                No priority data available.
              </p>
            ) : (
              <>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={priorityData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={75}
                        label={({ name, percent }) =>
                          `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`
                        }
                      >
                        {priorityData.map((item) => (
                          <Cell
                            key={item.name}
                            fill={item.color}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-3 space-y-2">
                  {priorityData.map((item) => (
                    <div
                      key={item.name}
                      className="flex justify-between text-sm"
                    >
                      <span className="text-slate-600">
                        {item.name}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </article>
  );
}