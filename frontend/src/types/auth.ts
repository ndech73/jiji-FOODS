export const userRoles = ['CUSTOMER', 'VENDOR', 'RIDER'] as const;

export type UserRole = (typeof userRoles)[number];

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  shop_name?: string;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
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
    typeof user.id === 'string' &&
    typeof user.name === 'string' &&
    typeof user.email === 'string' &&
    isUserRole(user.role) &&
    (user.shop_name === undefined || typeof user.shop_name === 'string')
  );
}
