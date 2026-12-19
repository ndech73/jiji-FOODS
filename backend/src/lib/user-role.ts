export const userRoles = ['CUSTOMER', 'VENDOR', 'RIDER', 'ADMIN'] as const;

export type UserRole = (typeof userRoles)[number];

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && userRoles.some((role) => role === value);
}

export function hasRole(
  currentRole: UserRole | undefined,
  allowedRoles: readonly UserRole[],
): boolean {
  return currentRole !== undefined && allowedRoles.includes(currentRole);
}