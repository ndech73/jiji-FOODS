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

// A rider is Online only after switching it on in the Status page
async function isOnline(userId: string): Promise<boolean> {
  const profile = await prisma.riderProfile.findUnique({
    where: { userId },
    select: { isActive: true },
  });
  return profile?.isActive ?? false;
}

export const riderRouter = Router();

riderRouter.use(authenticate, requireRole('RIDER'));

riderRouter.get('/', async (request, response) => {
  const userId = request.auth!.userId;
  const online = await isOnline(userId);

  // No phone or address here: a rider sees them only after taking the order.
  // An offline rider is not shown waiting orders.
  const available = online
    ? await prisma.order.findMany({
        where: { status: 'ACCEPTED', riderId: null },
        select: fields,
        orderBy: { createdAt: 'asc' },
        take: 50,
      })
    : [];
  const mine = await prisma.order.findMany({
    where: { riderId: userId },
    select: { ...fields, phone: true, address: true },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  response.json({ online, available, mine });
});

riderRouter.patch('/:id/take', requireTrustedOrigin, async (request, response) => {
  if (!(await isOnline(request.auth!.userId))) {
    throw new HttpError(403, 'Switch to Online before taking orders');
  }

  // riderId: null means two riders can never take the same order
  const result = await prisma.order.updateMany({
    where: { id: orderId(request.params.id), status: 'ACCEPTED', riderId: null },
    data: { status: 'DELIVERING', riderId: request.auth!.userId },
  });
  if (result.count === 0)
    throw new HttpError(409, 'Another rider already took this order');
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
  if (result.count === 0)
    throw new HttpError(409, 'This order cannot be marked delivered');
  response.sendStatus(204);
});