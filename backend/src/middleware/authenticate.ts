import { jwtVerify } from 'jose';
import { errors as joseErrors } from 'jose';
import type { RequestHandler } from 'express';
import { environment } from '../config/env.js';
import { HttpError } from '../lib/errors.js';
import { isUserRole } from '../lib/user-role.js';

export const authenticate: RequestHandler = async (request, _response, next) => {
  const authorization = request.get('authorization');
  const [scheme, token] = authorization?.split(' ') ?? [];

  if (scheme !== 'Bearer' || !token) {
    next(new HttpError(401, 'Authentication is required'));
    return;
  }

  try {
    const { payload } = await jwtVerify(token, environment.jwtAccessSecret, {
      issuer: environment.jwtIssuer,
      audience: environment.jwtAudience,
      algorithms: ['HS256'],
    });

    if (typeof payload.sub !== 'string' || !isUserRole(payload.role)) {
      next(new HttpError(401, 'Authentication token is invalid'));
      return;
    }

    request.auth = { userId: payload.sub, role: payload.role };
    next();
  } catch (error: unknown) {
    if (error instanceof joseErrors.JOSEError) {
      next(new HttpError(401, 'Authentication token is invalid or expired'));
      return;
    }

    next(error);
  }
};
