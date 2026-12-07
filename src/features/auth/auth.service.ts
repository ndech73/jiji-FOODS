import { apiRequest } from '../../services/api';
import type { AuthResponse } from '../../types/auth';
import type {
  Credentials,
  PasswordReset,
  PasswordResetRequest,
  RegistrationDetails,
} from './auth.types';

export function signIn(credentials: Credentials): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function register(details: RegistrationDetails): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/register', {
    method: 'POST',
    body: JSON.stringify(details),
  });
}

export function requestPasswordReset(
  request: PasswordResetRequest,
): Promise<{ message: string }> {
  return apiRequest('/api/forgot-password', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function resetPassword(
  request: PasswordReset,
): Promise<{ message: string }> {
  return apiRequest('/api/reset-password', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}
