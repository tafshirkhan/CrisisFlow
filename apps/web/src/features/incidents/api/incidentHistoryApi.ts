//This file use our existing Audit service
//Attaches the logged-in user's JWT.
//Requests audit events for one incident.
//Supports the existing Administrator and Dispatcher authorization.
import axios from 'axios';

import type { AuditLog } from '../../admin/types/audit.types';

const API_BASE_URL = 'http://127.0.0.1:3004/api/audit';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('crisisflow_access_token');

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }

  return config;
});

// Retrieves the audit history for an individual incident.
export async function getIncidentHistory(
  incidentId: string,
): Promise<AuditLog[]> {
  const response = await api.get<{ data: AuditLog[] }>(
    `/INCIDENT/${encodeURIComponent(incidentId)}`,
  );

  return response.data.data;
}
