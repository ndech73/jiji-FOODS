import type { UserRole } from '../../types/auth';

export interface Credentials {
  email: string;
  password: string;
  role: UserRole;
}

export interface RegistrationDetails extends Credentials {
  name: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordReset {
  token: string;
  newPassword: string;
}
