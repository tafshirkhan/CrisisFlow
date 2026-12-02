
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getReportsAnalytics,
} from '../api/reportsApi';

import type { ReportsAnalytics,ReportsDateFilter } from '../types/reports.types.js';

type ReportingPeriod = '7' | '30' | '90' | '365';

interface UseReportsResult {
  data: ReportsAnalytics | null;
  loading: boolean;
  error: string | null;
  period: ReportingPeriod;
  setPeriod: (period: ReportingPeriod) => void;
  refetch: () => Promise<void>;
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function useReports(): UseReportsResult {
  const [period, setPeriod] = useState<ReportingPeriod>('30');
  const [data, setData] = useState<ReportsAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filters: ReportsDateFilter = useMemo(() => {
    const endDate = new Date();
    const startDate = new Date(endDate);

    startDate.setDate(endDate.getDate() - (Number(period) - 1));

    return {
      startDate: formatDate(startDate),
      endDate: formatDate(endDate),
    };
  }, [period]);

  const refetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await getReportsAnalytics(filters);
      setData(result);
    } catch (err) {
      console.error('Failed to load reports analytics:', err);
      setError('Unable to load reports analytics. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return {
    data,
    loading,
    error,
    period,
    setPeriod,
    refetch,
  };
}