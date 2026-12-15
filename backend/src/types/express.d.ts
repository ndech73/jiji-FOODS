import type { UserRole } from '../lib/user-role.js';

declare global {
  namespace Express {
    interface Request {
      auth?: {
        userId: string;
        email: string;
        name: string;
        role: UserRole;
      };
    }
  }
}

export {};