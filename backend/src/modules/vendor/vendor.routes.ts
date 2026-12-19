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

const profileFields = {
  storeName: true,
  approvalStatus: true,
  reviewNote: true,
} as const;

export const vendorRouter = Router();

vendorRouter.use(authenticate, requireRole('VENDOR'));

// The store name lives in our own database, so the app asks for it after every sign-in.
// The approval status tells the seller whether customers can see their kitchen yet.
vendorRouter.get('/profile', async (request, response) => {
  const profile = await prisma.vendorProfile.findUnique({
    where: { userId: request.auth!.userId },
    select: profileFields,
  });
  response.json({
    shop_name: profile?.storeName ?? '',
    approval_status: profile?.approvalStatus ?? null,
    review_note: profile?.reviewNote ?? null,
  });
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

    // A seller we turned down can fix things and save again to ask for a new look
    const existing = await prisma.vendorProfile.findUnique({
      where: { userId },
      select: { approvalStatus: true },
    });
    const askAgain = existing?.approvalStatus === 'REJECTED';

    const profile = await prisma.vendorProfile.upsert({
      where: { userId },
      create: { userId, storeName },
      update: askAgain
        ? { storeName, approvalStatus: 'PENDING', reviewNote: null }
        : { storeName },
      select: profileFields,
    });

    response.json({
      shop_name: profile.storeName,
      approval_status: profile.approvalStatus,
      review_note: profile.reviewNote,
    });
  },
);