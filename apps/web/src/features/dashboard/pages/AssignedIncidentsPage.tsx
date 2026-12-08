
import { useEffect } from 'react';

import MyActiveAssignments from '../components/MyActiveAssignments';
import { useResponderAssignments } from '../hooks/useResponderAssignments';
import { useSearchParams } from 'react-router-dom';

export default function AssignedIncidentsPage() {
 const [searchParams] = useSearchParams();
 const notificationReference = searchParams.get('reference');
 
  const {
    data,
    loading,
    error,
    fetchMyAssignments,
  } = useResponderAssignments();

  useEffect(() => {
    void fetchMyAssignments();
  }, []);

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-xl font-bold text-slate-900">
          Assigned Incidents
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          View and manage emergency incidents assigned to you.
        </p>
      </section>

      <MyActiveAssignments
        data={data}
        loading={loading}
        error={error}
        refetch={fetchMyAssignments}
        targetReference={notificationReference}
      />
    </div>
  );
}
