import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import type { CookieOptions, Request, RequestHandler } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import { environment } from '../../config/env.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireTrustedOrigin } from '../../middleware/require-trusted-origin.js';
import { validateBody } from '../../middleware/validate-body.js';
import { HttpError } from '../../lib/errors.js';
import {
  getUserById,
  loginUser,
  registerUser,
  revokeRefreshToken,
  rotateRefreshToken,
  type AuthSession,
} from './auth.service.js';
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from './auth.schemas.js';

export const refreshCookieName = 'jiji_refresh';

const refreshCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: environment.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth',
  maxAge: environment.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
};

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

function sendSession(
  response: import('express').Response,
  session: AuthSession,
  status: number,
) {
  response.setHeader('Cache-Control', 'no-store');
  response.cookie(refreshCookieName, session.refreshToken, refreshCookieOptions);
  response.status(status).json({
    user: session.user,
    accessToken: session.accessToken,
  });
}

const registerHandler: RequestHandler<
  ParamsDictionary,
  unknown,
  RegisterInput
> = async (request: Request<ParamsDictionary, unknown, RegisterInput>, response) => {
  const session = await registerUser(request.body);
  sendSession(response, session, 201);
};

const loginHandler: RequestHandler<ParamsDictionary, unknown, LoginInput> = async (
  request: Request<ParamsDictionary, unknown, LoginInput>,
  response,
) => {
  const session = await loginUser(request.body);
  sendSession(response, session, 200);
};

export const authRouter = Router();

authRouter.post(
  '/register',
  authRateLimit,
  requireTrustedOrigin,
  validateBody(registerSchema),
  registerHandler,
);
authRouter.post(
  '/login',
  authRateLimit,
  requireTrustedOrigin,
  validateBody(loginSchema),
  loginHandler,
);
authRouter.post('/refresh', requireTrustedOrigin, async (request, response) => {
  const presentedToken = request.cookies[refreshCookieName];
  if (!presentedToken) {
    response.setHeader('Cache-Control', 'no-store');
    response.sendStatus(204);
    return;
  }

  const session = await rotateRefreshToken(presentedToken);
  if (!session) {
    response.clearCookie(refreshCookieName, refreshCookieOptions);
    throw new HttpError(401, 'Refresh session is invalid or expired');
  }

  sendSession(response, session, 200);
});
authRouter.post('/logout', requireTrustedOrigin, async (request, response) => {
  await revokeRefreshToken(request.cookies[refreshCookieName]);
  response.clearCookie(refreshCookieName, refreshCookieOptions);
  response.sendStatus(204);
});
authRouter.get('/me', authenticate, async (request, response) => {
  if (!request.auth) {
    throw new HttpError(401, 'Authentication is required');
  }

  response.json({ user: await getUserById(request.auth.userId) });
});
