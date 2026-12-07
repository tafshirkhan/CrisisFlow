import { useCallback, useEffect, useState } from 'react';

import { getResolutionReports } from '../api/resolutionReportsApi';
import type { ResolutionReport } from '../types/resolutionReports.types.js';

export function useResolutionReports() {
  const [reports, setReports] = useState<ResolutionReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getResolutionReports();

      setReports(response.reports);
    } catch (error) {
      console.error('Failed to retrieve resolution reports:', error);
      setError('Unable to load resolution reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchReports();
  }, [fetchReports]);

  return {
    reports,
    loading,
    error,
    refreshReports: fetchReports,
  };
}