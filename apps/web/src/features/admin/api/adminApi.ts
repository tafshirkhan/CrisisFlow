
import axios from 'axios';

import type {
  GetUsersResponse,
  ManageableRole,
  UpdateUserRoleResponse,
} from '../types/admin.types';

//Uses  existing Identity Service API.
const API_BASE_URL = 'http://127.0.0.1:3002/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
});

//Automatically attaches the logged-in user's JWT.
//Reuses the existing session storage token.
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('crisisflow_access_token');

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }

  return config;
});

export async function getAllUsers(): Promise<GetUsersResponse> {
  const response = await api.get<GetUsersResponse>('/admin/users');

  return response.data;
}

export async function updateUserRole(
  userId: string,
  role: ManageableRole,
): Promise<UpdateUserRoleResponse> {
  const response = await api.patch<UpdateUserRoleResponse>(
    `/admin/users/${userId}/role`,
    { role },
  );

  return response.data;
}

export interface UserNameLookup {
  id: string;
  full_name: string;
}

export async function getUsersByIds(
  userIds: string[],
): Promise<UserNameLookup[]> {
  const response = await api.post<{
    count: number;
    users: UserNameLookup[];
  }>('/admin/users/lookup', { userIds });

  return response.data.users;
}