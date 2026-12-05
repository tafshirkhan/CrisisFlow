
import { useState } from 'react';

import type { Incident } from '../../../types/app.types';

import DashboardStats from '../components/DashboardStats';
import ResponseOverview from '../components/ResponseOverview';
import PriorityAttention from '../components/PriorityAttention';
import RecentIncidents from '../components/RecentIncidents';
import ResponderWorkload from '../components/ResponderWorkload';

import { useDashboardStats } from '../hooks/useDashboardStats';
import { useResponderWorkload } from '../hooks/useResponderWorkload';

interface OperationalDashboardProps {
  onMenuSelect: (menu: string) => void;
}

export default function OperationalDashboard({
  onMenuSelect,
}: OperationalDashboardProps) {
  const [priorityFilter, setPriorityFilter] =
    useState<Incident['priority'] | 'All'>('All');

  const {
    data,
    loading,
    error,
    refetch,
  } = useDashboardStats();

  const {
    data: workload,
    loading: workloadLoading,
    error: workloadError,
    refetch: refetchWorkload,
  } = useResponderWorkload();

  return (
    <>
      <DashboardStats
        stats={data}
        loading={loading}
        error={error}
        activeResponders={workload?.count ?? 0}
        workloadLoading={workloadLoading}
        workloadError={workloadError}
      />

      <div className="mt-6">
        <ResponderWorkload
          data={workload}
          loading={workloadLoading}
          error={workloadError}
          refetch={refetchWorkload}
        />
      </div>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <RecentIncidents
          onMenuSelect={onMenuSelect}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
        />

        <div className="space-y-6">
          <ResponseOverview
            stats={data}
            loading={loading}
            error={error}
          />

          <PriorityAttention
            stats={data}
            loading={loading}
            error={error}
            onPrioritySelect={setPriorityFilter}
            onMenuSelect={onMenuSelect}
            isCitizen={false}
          />
        </div>
      </section>

      {error && (
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 text-sm font-semibold text-blue-700 hover:text-blue-900"
        >
          Retry loading dashboard statistics
        </button>
      )}
    </>
  );
}
