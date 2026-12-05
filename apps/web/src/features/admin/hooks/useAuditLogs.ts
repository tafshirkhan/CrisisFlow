
import { useCallback, useEffect, useState } from 'react';

import { getAllAuditLogs } from '../api/auditApi';
import type { AuditLog } from '../types/audit.types';

export function useAuditLogs() {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAuditLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getAllAuditLogs();

      setAuditLogs(response.data);
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
      setError('Unable to load audit logs. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAuditLogs();
  }, [fetchAuditLogs]);

  return {
    auditLogs,
    loading,
    error,
    refreshAuditLogs: fetchAuditLogs,
  };
}
//what does the hook returns?
//auditLogs - stores all audit events.
//loading -indicates whether records are loading.
//error - displays API errors.
//refreshAuditLogs - reloads audit records.