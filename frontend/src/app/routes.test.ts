import { describe, expect, it } from 'vitest';
import { dashboardPath, roleLoginPaths } from './routes';

describe('role route helpers', () => {
  it('maps each role to its isolated dashboard namespace', () => {
    expect(dashboardPath('CUSTOMER')).toBe('/customer');
    expect(dashboardPath('VENDOR')).toBe('/vendor');
    expect(dashboardPath('RIDER')).toBe('/rider');
  });

  it('links each role to a role-aware login', () => {
    expect(roleLoginPaths.CUSTOMER).toBe('/login?role=CUSTOMER');
    expect(roleLoginPaths.VENDOR).toBe('/login?role=VENDOR');
    expect(roleLoginPaths.RIDER).toBe('/login?role=RIDER');
  });
});
