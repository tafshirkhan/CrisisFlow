
import axios from 'axios';


//Axios connection to your Incident Service.
const API_BASE_URL =
  import.meta.env.VITE_API_URL ??
  'http://127.0.0.1:3001/api/v1';

const dashboardApi = axios.create({
  baseURL: API_BASE_URL,
});

//Automatic JWT attachment.
dashboardApi.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('crisisflow_access_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export interface DashboardStats {
  totalIncidents: number;
  awaitingResponse: number;
  criticalIncidents: number;
  resolvedToday: number;
  responseOverview: {
    reported: number;
    underReview: number;
    dispatched: number;
    resolved: number;
  };
}

interface DashboardStatsResponse {
  message: string;
  data: DashboardStats;
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await dashboardApi.get<DashboardStatsResponse>(
    '/incidents/dashboard-stats',
  );

  return response.data.data;
};
