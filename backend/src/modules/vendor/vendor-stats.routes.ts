import { Router } from 'express';
import { prisma } from '../../config/prisma.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireRole } from '../../middleware/require-role.js';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const NAIROBI_OFFSET = 3 * HOUR; // Kenya is UTC+3 all year

// Midnight (Nairobi time) for the day that is `daysAgo` days before today
function nairobiDayStart(daysAgo: number): Date {
  const shifted = new Date(Date.now() + NAIROBI_OFFSET);
  shifted.setUTCHours(0, 0, 0, 0);
  return new Date(shifted.getTime() - NAIROBI_OFFSET - daysAgo * DAY);
}

export const vendorStatsRouter = Router();

vendorStatsRouter.use(authenticate, requireRole('VENDOR'));

vendorStatsRouter.get('/', async (request, response) => {
  // Only ever count things that belong to the logged-in seller
  const mine = { restaurant: { vendorProfile: { userId: request.auth!.userId } } };
  const todayStart = nairobiDayStart(0);

  const [
    menuItems,
    availableItems,
    ordersToday,
    statusCounts,
    deliveredWeek,
    deliveredAll,
  ] = await Promise.all([
    prisma.meal.count({ where: mine }),
    prisma.meal.count({ where: { ...mine, isAvailable: true } }),
    prisma.order.count({ where: { ...mine, createdAt: { gte: todayStart } } }),
    prisma.order.groupBy({ by: ['status'], where: mine, _count: { _all: true } }),
    prisma.order.findMany({
      where: { ...mine, status: 'DELIVERED', updatedAt: { gte: nairobiDayStart(6) } },
      select: { totalKes: true, updatedAt: true },
    }),
    prisma.order.aggregate({
      where: { ...mine, status: 'DELIVERED' },
      _sum: { totalKes: true },
      _count: { _all: true },
    }),
  ]);

  const count = (status: string) =>
    statusCounts.find((row) => row.status === status)?._count._all ?? 0;

  // One entry for each of the last 7 days, oldest first. A sale counts on the day it was delivered.
  const days = Array.from({ length: 7 }, (_, index) => {
    const start = nairobiDayStart(6 - index);
    const end = start.getTime() + DAY;
    const orders = deliveredWeek.filter(
      (order) => order.updatedAt >= start && order.updatedAt.getTime() < end,
    );
    return {
      date: new Date(start.getTime() + NAIROBI_OFFSET).toISOString().slice(0, 10),
      orders: orders.length,
      totalKes: orders.reduce((sum, order) => sum + order.totalKes, 0),
    };
  });

  response.json({
    menuItems,
    availableItems,
    ordersToday,
    pending: count('PENDING'),
    accepted: count('ACCEPTED'),
    delivering: count('DELIVERING'),
    delivered: deliveredAll._count._all,
    salesToday: days[6]?.totalKes ?? 0,
    salesWeek: days.reduce((sum, day) => sum + day.totalKes, 0),
    salesTotal: deliveredAll._sum.totalKes ?? 0,
    days,
  });
});