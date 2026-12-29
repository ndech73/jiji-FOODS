import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { environment } from '../../config/env.js';
import { HttpError } from '../../lib/errors.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireRole } from '../../middleware/require-role.js';
import { requireTrustedOrigin } from '../../middleware/require-trusted-origin.js';
import { validateBody } from '../../middleware/validate-body.js';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const NAIROBI_OFFSET = 3 * HOUR; // Kenya is UTC+3 all year

// Midnight (Nairobi time) for the day that is `daysAgo` days before today
function nairobiDayStart(daysAgo: number): Date {
  const shifted = new Date(Date.now() + NAIROBI_OFFSET);
  shifted.setUTCHours(0, 0, 0, 0);
  return new Date(shifted.getTime() - NAIROBI_OFFSET - daysAgo * DAY);
}

const availabilitySchema = z.object({ online: z.boolean() });

const profileSchema = z.object({
  phone: z.string().trim().regex(/^(\+254|0)[17]\d{8}$/, 'Enter a Kenyan phone number'),
  plateNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9 ]{5,10}$/, 'Enter your number plate'),
  photoUrl: z.url().max(500).optional(),
});
const profileFields = { phone: true, plateNumber: true, photoUrl: true } as const;

export const riderProfileRouter = Router();

riderProfileRouter.use(authenticate, requireRole('RIDER'));

riderProfileRouter.get('/stats', async (request, response) => {
  const { userId } = request.auth!;
  // Only this rider's own delivered orders
  const delivered = { riderId: userId, status: 'DELIVERED' };

  const [profile, waiting, delivering, deliveredWeek, deliveredAll] = await Promise.all(
    [
      prisma.riderProfile.findUnique({ where: { userId }, select: { isActive: true } }),
      prisma.order.count({ where: { status: 'ACCEPTED', riderId: null } }),
      prisma.order.count({ where: { status: 'DELIVERING', riderId: userId } }),
      prisma.order.findMany({
        where: { ...delivered, updatedAt: { gte: nairobiDayStart(6) } },
        select: { totalKes: true, updatedAt: true },
      }),
      prisma.order.aggregate({
        where: delivered,
        _sum: { totalKes: true },
        _count: { _all: true },
      }),
    ],
  );
  const online = profile?.isActive ?? false;

  // One entry for each of the last 7 days, oldest first. A trip counts on the day it was delivered.
  const days = Array.from({ length: 7 }, (_, index) => {
    const start = nairobiDayStart(6 - index);
    const end = start.getTime() + DAY;
    const orders = deliveredWeek.filter(
      (order) => order.updatedAt >= start && order.updatedAt.getTime() < end,
    );
    return {
      date: new Date(start.getTime() + NAIROBI_OFFSET).toISOString().slice(0, 10),
      orders: orders.length,
      cashKes: orders.reduce((sum, order) => sum + order.totalKes, 0),
    };
  });

  response.json({
    online,
    // An offline rider is not shown waiting orders
    waiting: online ? waiting : 0,
    delivering,
    deliveredToday: days[6]?.orders ?? 0,
    deliveredWeek: days.reduce((sum, day) => sum + day.orders, 0),
    deliveredTotal: deliveredAll._count._all,
    cashToday: days[6]?.cashKes ?? 0,
    cashWeek: days.reduce((sum, day) => sum + day.cashKes, 0),
    cashTotal: deliveredAll._sum.totalKes ?? 0,
    days,
  });
});

riderProfileRouter.put(
  '/availability',
  requireTrustedOrigin,
  validateBody(availabilitySchema),
  async (request, response) => {
    const { userId, email, name, role } = request.auth!;
    const { online } = request.body;

    // First time: copy the Supabase user into our own tables
    await prisma.user.upsert({
      where: { id: userId },
      create: { id: userId, email, name: name.slice(0, 120), role },
      update: {},
    });
    const profile = await prisma.riderProfile.upsert({
      where: { userId },
      create: { userId, isActive: online },
      update: { isActive: online },
      select: { isActive: true },
    });

    response.json({ online: profile.isActive });
  },
);

riderProfileRouter.get('/profile', async (request, response) => {
  const profile = await prisma.riderProfile.findUnique({
    where: { userId: request.auth!.userId },
    select: profileFields,
  });
  response.json(profile ?? { phone: null, plateNumber: null, photoUrl: null });
});

riderProfileRouter.put(
  '/profile',
  requireTrustedOrigin,
  validateBody(profileSchema),
  async (request, response) => {
    const { userId, email, name, role } = request.auth!;
    const { photoUrl } = request.body;
    // A rider may only use a photo from their own folder
    const own = `${environment.SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/public/rider-photos/${userId}/`;
    if (photoUrl && !photoUrl.startsWith(own)) throw new HttpError(400, 'That photo is not yours');

    await prisma.user.upsert({
      where: { id: userId },
      create: { id: userId, email, name: name.slice(0, 120), role },
      update: {},
    });
    const profile = await prisma.riderProfile.upsert({
      where: { userId },
      create: { userId, ...request.body },
      update: request.body,
      select: profileFields,
    });
    response.json(profile);
  },
);
