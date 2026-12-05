
import { useState } from 'react';

import type { Role, Incident } from '../../../types/app.types';

import DashboardStats from '../components/DashboardStats';
import ResponseOverview from '../components/ResponseOverview';
import PriorityAttention from '../components/PriorityAttention';
import DashboardHeader from '../components/DashboardHeader';
import RecentIncidents from '../components/RecentIncidents';
import ResponderWorkload from '../components/ResponderWorkload';

import { useDashboardStats } from '../hooks/useDashboardStats';
import { useResponderWorkload } from '../hooks/useResponderWorkload';
import ResponderAvailability from '../components/ResponderAvailability';

interface DashboardPageProps {
  role: Role;
  onMenuSelect: (menu: string) => void;
}

function OperationalDashboard({
  onMenuSelect,
}: {
  onMenuSelect: (menu: string) => void;
}) {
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

export default function DashboardPage({
  role,
  onMenuSelect,
}: DashboardPageProps) {
  const isOperationalRole =
    role === 'Dispatcher' || role === 'Administrator';

  return (
    <>
      <DashboardHeader
        role={role}
        onMenuSelect={onMenuSelect}
      />

      {isOperationalRole ? (
        <OperationalDashboard onMenuSelect={onMenuSelect} />
      ) : role === 'Citizen' ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Welcome to your Citizen Dashboard
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            Report an emergency and keep track of the incidents
            you have submitted.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onMenuSelect('Report Emergency')}
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Report Emergency
            </button>

            <button
              type="button"
              onClick={() => onMenuSelect('My Reports')}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              View My Reports
            </button>
          </div>
        </section>
      ) : (
        <div className="space-y-6">
          <ResponderAvailability />
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Responder Dashboard
              </h2>

              <p className="mt-2 text-sm text-slate-600">
                Your assigned incidents and response updates will be
                available here.
              </p>
          </section>
        </div>
      )}
    </>
  );
}