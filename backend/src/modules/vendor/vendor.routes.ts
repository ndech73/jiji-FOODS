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
vendorRouter.put(
  '/profile',
  requireTrustedOrigin,
  validateBody(vendorProfileSchema),
  async (request, response) => {
    if (!request.auth) {
      throw new HttpError(401, 'Authentication is required');
    }

    const profile = await prisma.vendorProfile.update({
      where: { userId: request.auth.userId },
      data: { storeName: request.body.storeName },
      select: { storeName: true },
    });

    response.json({ shop_name: profile.storeName });
  },
);
