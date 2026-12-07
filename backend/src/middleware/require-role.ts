import type { RequestHandler } from 'express';
import { HttpError } from '../lib/errors.js';
import { hasRole, type UserRole } from '../lib/user-role.js';

export function requireRole(...allowedRoles: UserRole[]): RequestHandler {
  return (request, _response, next) => {
    if (!hasRole(request.auth?.role, allowedRoles)) {
      next(new HttpError(403, 'You are not allowed to access this resource'));
      return;
    }

    next();
  };
}
