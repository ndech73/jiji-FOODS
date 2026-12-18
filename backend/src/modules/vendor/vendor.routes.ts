import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireRole } from '../../middleware/require-role.js';
import { requireTrustedOrigin } from '../../middleware/require-trusted-origin.js';
import { validateBody } from '../../middleware/validate-body.js';
import { HttpError } from '../../lib/errors.js';

const vendorProfileSchema = z.object({
  storeName: z.string().trim().min(1).max(160),
});

export const vendorRouter = Router();

vendorRouter.use(authenticate, requireRole('VENDOR'));

// The store name lives in our own database, so the app asks for it after every sign-in
vendorRouter.get('/profile', async (request, response) => {
  const profile = await prisma.vendorProfile.findUnique({
    where: { userId: request.auth!.userId },
    select: { storeName: true },
  });
  response.json({ shop_name: profile?.storeName ?? '' });
});

vendorRouter.put(
  '/profile',
  requireTrustedOrigin,
  validateBody(vendorProfileSchema),
  async (request, response) => {
    if (!request.auth) {
      throw new HttpError(401, 'Authentication is required');
    }

    const { userId, email, name, role } = request.auth;
    const { storeName } = request.body;

    // First save: copy the Supabase user into our own tables
    await prisma.user.upsert({
      where: { id: userId },
      create: { id: userId, email, name: name.slice(0, 120), role },
      update: {},
    });
    const profile = await prisma.vendorProfile.upsert({
      where: { userId },
      create: { userId, storeName },
      update: { storeName },
      select: { storeName: true },
    });

    response.json({ shop_name: profile.storeName });
  },
);