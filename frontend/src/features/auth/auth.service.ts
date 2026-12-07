import { apiRequest, setAccessToken } from '../../services/api';
import type { AuthResponse } from '../../types/auth';
import type { Credentials, RegistrationDetails } from './auth.types';

let refreshRequest: Promise<AuthResponse | null> | null = null;

export function signIn(credentials: Credentials): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function register(details: RegistrationDetails): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(details),
  });
}

export function refreshSession(): Promise<AuthResponse | null> {
  if (!refreshRequest) {
    refreshRequest = apiRequest<AuthResponse | undefined>('/api/auth/refresh', {
      method: 'POST',
    })
      .then((response) => {
        if (!response) return null;
        setAccessToken(response.accessToken);
        return response;
      })
      .finally(() => {
        refreshRequest = null;
      });
  }

  return refreshRequest;
}

export function revokeSession(): Promise<void> {
  return apiRequest<void>('/api/auth/logout', { method: 'POST' });
}
