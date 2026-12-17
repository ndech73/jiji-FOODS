import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireRole } from '../../middleware/require-role.js';
import { requireTrustedOrigin } from '../../middleware/require-trusted-origin.js';
import { HttpError } from '../../lib/errors.js';

const fields = {
  id: true,
  status: true,
  totalKes: true,
  restaurant: { select: { name: true } },
  items: { select: { id: true, name: true, quantity: true } },
} as const;

function orderId(value: unknown): string {
  const result = z.uuid().safeParse(value);
  if (!result.success) throw new HttpError(404, 'Order not found');
  return result.data;
}

export const riderRouter = Router();

riderRouter.use(authenticate, requireRole('RIDER'));

riderRouter.get('/', async (request, response) => {
  // No phone or address here: a rider sees them only after taking the order
  const available = await prisma.order.findMany({
    where: { status: 'ACCEPTED', riderId: null },
    select: fields,
    orderBy: { createdAt: 'asc' },
    take: 50,
  });
  const mine = await prisma.order.findMany({
    where: { riderId: request.auth!.userId },
    select: { ...fields, phone: true, address: true },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  response.json({ available, mine });
});

riderRouter.patch('/:id/take', requireTrustedOrigin, async (request, response) => {
  // riderId: null means two riders can never take the same order
  const result = await prisma.order.updateMany({
    where: { id: orderId(request.params.id), status: 'ACCEPTED', riderId: null },
    data: { status: 'DELIVERING', riderId: request.auth!.userId },
  });
  if (result.count === 0) throw new HttpError(409, 'Another rider already took this order');
  response.sendStatus(204);
});

riderRouter.patch('/:id/delivered', requireTrustedOrigin, async (request, response) => {
  const result = await prisma.order.updateMany({
    where: {
      id: orderId(request.params.id),
      status: 'DELIVERING',
      riderId: request.auth!.userId,
    },
    data: { status: 'DELIVERED' },
  });
  if (result.count === 0) throw new HttpError(409, 'This order cannot be marked delivered');
  response.sendStatus(204);
});