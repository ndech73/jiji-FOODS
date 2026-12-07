import type { UserRole } from '../types/auth';

export function dashboardPath(role: UserRole): string {
  return `/${role}`;
}

export const roleLoginPaths: Record<UserRole, string> = {
  customer: '/login?role=customer',
  vendor: '/login?role=vendor',
  rider: '/login?role=rider',
};
