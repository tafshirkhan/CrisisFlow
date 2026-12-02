
import {
  Siren,
  AlertTriangle,
  CheckCircle2,
  Activity,
} from 'lucide-react';

import type { ReportsAnalytics } from '../types/reports.types.js';

interface ReportsSummaryProps {
  data: ReportsAnalytics | null;
  loading: boolean;
}

export default function ReportsSummary({
  data,
  loading,
}: ReportsSummaryProps) {
  const cards = [
    {
      title: 'Total incidents',
      value: data?.summary.totalIncidents,
      icon: Siren,
      color: 'text-blue-600',
      background: 'bg-blue-50',
    },
    {
      title: 'Critical incidents',
      value: data?.summary.criticalIncidents,
      icon: AlertTriangle,
      color: 'text-red-600',
      background: 'bg-red-50',
    },
    {
      title: 'Resolved incidents',
      value: data?.summary.resolvedIncidents,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      background: 'bg-emerald-50',
    },
    {
      title: 'Active incidents',
      value: data?.summary.activeIncidents,
      icon: Activity,
      color: 'text-violet-600',
      background: 'bg-violet-50',
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <article
            key={card.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {card.title}
                </p>

                <p className="mt-4 text-2xl font-bold text-slate-900">
                  {loading ? (
                    <span className="text-slate-300">...</span>
                  ) : (
                    card.value ?? 0
                  )}
                </p>
              </div>

              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.background} ${card.color}`}
              >
                <Icon size={21} />
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-400">
              Reporting period statistics
            </p>
          </article>
        );
      })}
    </section>
  );
}