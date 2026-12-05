
import { useEffect } from 'react';

import ResponderAvailability from '../components/ResponderAvailability';
import MyActiveAssignments from '../components/MyActiveAssignments';

import { useResponderAssignments } from '../hooks/useResponderAssignments';

export default function ResponderDashboard() {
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
      <ResponderAvailability />

      <MyActiveAssignments
        data={data}
        loading={loading}
        error={error}
        refetch={fetchMyAssignments}
      />
    </div>
  );
}
