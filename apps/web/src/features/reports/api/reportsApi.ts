
import axios from 'axios';

import type {
  ReportsDateFilter,
  ReportsAnalytics,
  ReportsAnalyticsResponse,
} from '../types/reports.types.js';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ??
  'http://127.0.0.1:3001/api/v1';

const reportsApi = axios.create({
  baseURL: API_BASE_URL,
});

reportsApi.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('crisisflow_access_token');

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }

  return config;
});

export const getReportsAnalytics = async (
  filters: ReportsDateFilter,
): Promise<ReportsAnalytics> => {
  const response = await reportsApi.get<ReportsAnalyticsResponse>(
    '/reports/analytics',
    { params: filters },
  );

  return response.data.data;
};
