
import axios from 'axios';

import type {
  ResponderAvailabilityResponse,
  UpdateResponderAvailabilityResponse,
} from '../types/responderAvailability.types';

const IDENTITY_API_URL =
  import.meta.env.VITE_IDENTITY_API_URL ??
  'http://127.0.0.1:3002/api/v1/auth';

const API_BASE_URL = IDENTITY_API_URL.replace(/\/auth\/?$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('crisisflow_access_token');

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }

  return config;
});

export async function getResponderAvailability(): Promise<boolean> {
  const response = await api.get<ResponderAvailabilityResponse>(
    '/responders/availability',
  );

  return response.data.availability;
}

export async function updateResponderAvailability(
  isAvailable: boolean,
): Promise<boolean> {
  const response =
    await api.patch<UpdateResponderAvailabilityResponse>(
      '/responders/availability',
      { isAvailable },
    );

  return response.data.availability;
}
