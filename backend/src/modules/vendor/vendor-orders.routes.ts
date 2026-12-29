import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireRole } from '../../middleware/require-role.js';
import { requireTrustedOrigin } from '../../middleware/require-trusted-origin.js';
import { HttpError } from '../../lib/errors.js';
import { withRider } from '../rider/rider-card.js';

// Only ever match orders that belong to the logged-in seller
const ownedBy = (userId: string) => ({ restaurant: { vendorProfile: { userId } } });

export const vendorOrdersRouter = Router();

vendorOrdersRouter.use(authenticate, requireRole('VENDOR'));

vendorOrdersRouter.get('/', async (request, response) => {
  const orders = await prisma.order.findMany({
    where: ownedBy(request.auth!.userId),
    select: {
      id: true,
      status: true,
      riderId: true,
      phone: true,
      address: true,
      totalKes: true,
      createdAt: true,
      items: { select: { id: true, name: true, quantity: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  response.json(await withRider(orders));
});

vendorOrdersRouter.patch('/:id/accept', requireTrustedOrigin, async (request, response) => {
  const id = z.uuid().safeParse(request.params.id);
  if (!id.success) throw new HttpError(404, 'Order not found');

  const result = await prisma.order.updateMany({
    where: { id: id.data, status: 'PENDING', ...ownedBy(request.auth!.userId) },
    data: { status: 'ACCEPTED' },
  });
  if (result.count === 0) throw new HttpError(409, 'This order cannot be accepted');
  response.sendStatus(204);
});