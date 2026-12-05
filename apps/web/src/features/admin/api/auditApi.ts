
import axios from 'axios';

import type {
  GetAuditLogsResponse,
} from '../types/audit.types';

const API_BASE_URL = 'http://127.0.0.1:3004/api/audit';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Automatically attaches the logged-in user's JWT.
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('crisisflow_access_token');

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }

  return config;
});

// Retrieves all system audit events.
export async function getAllAuditLogs(): Promise<GetAuditLogsResponse> {
  const response = await api.get<GetAuditLogsResponse>('/');

  return response.data;
}
