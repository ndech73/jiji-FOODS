export const userRoles = ['customer', 'vendor', 'rider'] as const;

export type UserRole = (typeof userRoles)[number];

export interface AuthUser {
  id: string | number;
  name: string;
  email: string;
  role: UserRole;
  shop_name?: string;
}

export interface AuthResponse {
  user: AuthUser;
}

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && userRoles.some((role) => role === value);
}

export function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const user = value as Record<string, unknown>;
  return (
    (typeof user.id === 'string' || typeof user.id === 'number') &&
    typeof user.name === 'string' &&
    typeof user.email === 'string' &&
    isUserRole(user.role)
  );
}
