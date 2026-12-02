
import {
  Siren,
  Clock3,
  Radio,
  CheckCircle2,
} from 'lucide-react';

import type { DashboardStats as DashboardStatsData } from '../api/dashboardApi';


interface DashboardStatsProps {
  stats: DashboardStatsData | null;
  loading: boolean;
  error: string | null;
  activeResponders: number;
  workloadLoading: boolean;
  workloadError: string | null;
}

export default function DashboardStats({
  stats,
  loading,
  error,
  activeResponders,
  workloadLoading,
  workloadError,
}: DashboardStatsProps) {
  
  const cards = [
    {
      label: 'Total incidents',
      value: stats?.totalIncidents,
      loading,
      error,
      icon: Siren,
      color: 'text-blue-600',
      background: 'bg-blue-50',
    },
    {
      label: 'Awaiting response',
      value: stats?.awaitingResponse,
      loading,
      error,
      icon: Clock3,
      color: 'text-amber-600',
      background: 'bg-amber-50',
    },
    {
      label: 'Active responders',
      value: activeResponders,
      loading: workloadLoading,
      error: workloadError,
      icon: Radio,
      color: 'text-violet-600',
      background: 'bg-violet-50',
    },
    {
      label: 'Resolved today',
      value: stats?.resolvedToday,
      loading,
      error,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      background: 'bg-emerald-50',
    },
  ];

  return (
    <section>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-100/70"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.label}
                  </p>

                  <p className="mt-3 text-3xl font-bold tracking-tight">
                    {card.loading ? (
                      <span className="text-slate-300">...</span>
                    ) : card.error ? (
                      <span className="text-slate-400">—</span>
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

              <p className="mt-4 text-xs text-slate-400">
                Live operational data
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}