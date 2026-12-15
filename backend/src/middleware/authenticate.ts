import type { RequestHandler } from 'express';
import { environment } from '../config/env.js';
import { HttpError } from '../lib/errors.js';
import { isUserRole } from '../lib/user-role.js';

// Asks Supabase to check the token, using only the user's own access rights
function askSupabase(path: string, token: string) {
  return fetch(`${environment.SUPABASE_URL}${path}`, {
    headers: {
      apikey: environment.SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${token}`,
    },
    signal: AbortSignal.timeout(8000),
  });
}

export const authenticate: RequestHandler = async (request, _response, next) => {
  const [scheme, token] = request.get('authorization')?.split(' ') ?? [];

  if (scheme !== 'Bearer' || !token) {
    next(new HttpError(401, 'Authentication is required'));
    return;
  }

  // 1. Is this a real, unexpired login?
  const userResponse = await askSupabase('/auth/v1/user', token);
  if (userResponse.status === 401 || userResponse.status === 403) {
    next(new HttpError(401, 'Authentication token is invalid or expired'));
    return;
  }
  if (!userResponse.ok) {
    next(new HttpError(503, 'Login check is unavailable. Please try again.'));
    return;
  }
  const user = (await userResponse.json()) as { id: string; email: string };

  // 2. What is their role? Read it from the database, never from the browser
  const profileResponse = await askSupabase(
    `/rest/v1/profiles?select=name,role&id=eq.${encodeURIComponent(user.id)}`,
    token,
  );
  if (!profileResponse.ok) {
    next(new HttpError(503, 'Login check is unavailable. Please try again.'));
    return;
  }
  const [profile] = (await profileResponse.json()) as { name: string; role: unknown }[];

  if (!isUserRole(profile?.role)) {
    next(new HttpError(403, 'Choose an account type first'));
    return;
  }

  request.auth = {
    userId: user.id,
    email: user.email,
    name: profile.name,
    role: profile.role,
  };
  next();
};