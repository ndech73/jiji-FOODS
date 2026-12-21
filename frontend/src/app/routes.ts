import type { UserRole } from '../types/auth';

export function dashboardPath(role: UserRole): string {
  return `/${role.toLowerCase()}`;
}

export const roleLoginPaths: Record<UserRole, string> = {
  CUSTOMER: '/login?role=CUSTOMER',
  VENDOR: '/login?role=VENDOR',
  RIDER: '/login?role=RIDER',
  ADMIN: '/login?role=ADMIN',
};
