import axios from 'axios';

import type {
  ResolutionReportsResponse,
} from '../types/resolutionReports.types';

const API_BASE_URL =
  import.meta.env.VITE_ASSIGNMENT_API_URL ??
  'http://127.0.0.1:3003/api/v1';

const resolutionReportsApi = axios.create({
  baseURL: API_BASE_URL,
});

resolutionReportsApi.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('crisisflow_access_token');

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }

  return config;
});

export const getResolutionReports = async (): Promise<
  ResolutionReportsResponse
> => {
  const response =
    await resolutionReportsApi.get<ResolutionReportsResponse>(
      '/assignments/resolution-reports',
    );

  return response.data;
};