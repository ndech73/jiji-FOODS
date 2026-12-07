import type { RequestHandler } from 'express';
import { environment } from '../config/env.js';
import { HttpError } from '../lib/errors.js';

export const requireTrustedOrigin: RequestHandler = (request, _response, next) => {
  const origin = request.get('origin');
  if (!origin || !environment.CORS_ORIGINS.includes(origin)) {
    next(new HttpError(403, 'Request origin is not allowed'));
    return;
  }

  next();
};
