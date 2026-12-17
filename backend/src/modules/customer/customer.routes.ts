import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireRole } from '../../middleware/require-role.js';
import { requireTrustedOrigin } from '../../middleware/require-trusted-origin.js';
import { validateBody } from '../../middleware/validate-body.js';

const deliverySchema = z.object({
  phone: z.string().trim().regex(/^(\+254|0)[17]\d{8}$/, 'Enter a Kenyan phone number'),
  address: z.string().trim().min(5).max(300),
});

export const customerRouter = Router();

customerRouter.use(authenticate, requireRole('CUSTOMER'));

customerRouter.get('/delivery', async (request, response) => {
  const profile = await prisma.customerProfile.findUnique({
    where: { userId: request.auth!.userId },
  });
  response.json({ phone: profile?.phone ?? '', address: profile?.address ?? '' });
});

customerRouter.put(
  '/delivery',
  requireTrustedOrigin,
  validateBody(deliverySchema),
  async (request, response) => {
    const { userId, email, name, role } = request.auth!;
    const { phone, address } = request.body;

    await prisma.user.upsert({
      where: { id: userId },
      create: { id: userId, email, name: name.slice(0, 120), role },
      update: {},
    });
    await prisma.customerProfile.upsert({
      where: { userId },
      create: { userId, phone, address },
      update: { phone, address },
    });
    response.json({ phone, address });
  },
);