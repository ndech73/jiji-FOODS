import { describe, expect, it } from 'vitest';
import { hasRole } from '../src/lib/user-role.js';

describe('role authorization policy', () => {
  it('allows only explicitly permitted roles', () => {
    expect(hasRole('VENDOR', ['VENDOR'])).toBe(true);
    expect(hasRole('CUSTOMER', ['VENDOR'])).toBe(false);
    expect(hasRole(undefined, ['RIDER'])).toBe(false);
  });
});
