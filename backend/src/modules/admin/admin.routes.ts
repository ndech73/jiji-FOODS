import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireRole } from '../../middleware/require-role.js';
import { requireTrustedOrigin } from '../../middleware/require-trusted-origin.js';
import { validateBody } from '../../middleware/validate-body.js';
import { HttpError } from '../../lib/errors.js';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const NAIROBI_OFFSET = 3 * HOUR; // Kenya is UTC+3 all year

// Midnight (Nairobi time) for the day that is `daysAgo` days before today
function nairobiDayStart(daysAgo: number): Date {
  const shifted = new Date(Date.now() + NAIROBI_OFFSET);
  shifted.setUTCHours(0, 0, 0, 0);
  return new Date(shifted.getTime() - NAIROBI_OFFSET - daysAgo * DAY);
}

// The seller must say why, because the seller will read it
const rejectSchema = z.object({ note: z.string().trim().min(3).max(300) });

function sellerId(value: unknown): string {
  const result = z.uuid().safeParse(value);
  if (!result.success) throw new HttpError(404, 'Seller not found');
  return result.data;
}

export const adminRouter = Router();

// Only our own staff get past this line
adminRouter.use(authenticate, requireRole('ADMIN'));

adminRouter.get('/stats', async (_request, response) => {
  const todayStart = nairobiDayStart(0);
  const weekStart = nairobiDayStart(6);
  const delivered = { status: 'DELIVERED' } as const;

  const [
    sellerCounts,
    peopleCounts,
    ordersToday,
    ordersTotal,
    statusCounts,
    salesToday,
    salesWeek,
    salesTotal,
  ] = await Promise.all([
    prisma.vendorProfile.groupBy({ by: ['approvalStatus'], _count: { _all: true } }),
    prisma.profiles.groupBy({ by: ['role'], _count: { _all: true } }),
    prisma.order.count({ where: { createdAt: { gte: todayStart } } }),
    prisma.order.count(),
    prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.order.aggregate({
      where: { ...delivered, updatedAt: { gte: todayStart } },
      _sum: { totalKes: true },
    }),
    prisma.order.aggregate({
      where: { ...delivered, updatedAt: { gte: weekStart } },
      _sum: { totalKes: true },
    }),
    prisma.order.aggregate({ where: delivered, _sum: { totalKes: true } }),
  ]);

  const sellers = (status: string) =>
    sellerCounts.find((row) => row.approvalStatus === status)?._count._all ?? 0;
  const people = (role: string) =>
    peopleCounts.find((row) => row.role === role)?._count._all ?? 0;
  const orders = (status: string) =>
    statusCounts.find((row) => row.status === status)?._count._all ?? 0;

  response.json({
    sellers: {
      pending: sellers('PENDING'),
      approved: sellers('APPROVED'),
      rejected: sellers('REJECTED'),
    },
    people: {
      customers: people('CUSTOMER'),
      sellers: people('VENDOR'),
      riders: people('RIDER'),
      staff: people('ADMIN'),
    },
    orders: {
      today: ordersToday,
      total: ordersTotal,
      pending: orders('PENDING'),
      inProgress: orders('ACCEPTED') + orders('DELIVERING'),
      delivered: orders('DELIVERED'),
    },
    sales: {
      today: salesToday._sum.totalKes ?? 0,
      week: salesWeek._sum.totalKes ?? 0,
      total: salesTotal._sum.totalKes ?? 0,
    },
  });
});

// Every seller who has saved a store name, oldest first so nobody waits forever
adminRouter.get('/sellers', async (_request, response) => {
  const sellers = await prisma.vendorProfile.findMany({
    where: { storeName: { not: null } },
    select: {
      id: true,
      storeName: true,
      approvalStatus: true,
      reviewNote: true,
      reviewedAt: true,
      reviewedBy: true,
      createdAt: true,
      user: { select: { name: true, email: true } },
      restaurants: { select: { _count: { select: { meals: true } } } },
    },
    orderBy: { createdAt: 'asc' },
    take: 500,
  });

  response.json(
    sellers.map((seller) => ({
      id: seller.id,
      storeName: seller.storeName ?? '',
      status: seller.approvalStatus,
      reviewNote: seller.reviewNote,
      reviewedAt: seller.reviewedAt,
      reviewedBy: seller.reviewedBy,
      createdAt: seller.createdAt,
      ownerName: seller.user.name,
      ownerEmail: seller.user.email,
      mealCount: seller.restaurants.reduce(
        (sum, restaurant) => sum + restaurant._count.meals,
        0,
      ),
    })),
  );
});

// Saves the decision and shows or hides the seller's kitchen in one step
async function decide(
  id: string,
  decision: {
    status: 'APPROVED' | 'REJECTED';
    note: string | null;
    reviewedBy: string;
  },
) {
  await prisma.$transaction(async (tx) => {
    const updated = await tx.vendorProfile.updateMany({
      where: { id },
      data: {
        approvalStatus: decision.status,
        reviewNote: decision.note,
        reviewedBy: decision.reviewedBy,
        reviewedAt: new Date(),
      },
    });
    if (updated.count === 0) throw new HttpError(404, 'Seller not found');

    await tx.restaurant.updateMany({
      where: { vendorProfileId: id },
      data: { isActive: decision.status === 'APPROVED' },
    });
  });
}

adminRouter.post(
  '/sellers/:id/approve',
  requireTrustedOrigin,
  async (request, response) => {
    await decide(sellerId(request.params.id), {
      status: 'APPROVED',
      note: null,
      reviewedBy: request.auth!.email,
    });
    response.sendStatus(204);
  },
);

adminRouter.post(
  '/sellers/:id/reject',
  requireTrustedOrigin,
  validateBody(rejectSchema),
  async (request, response) => {
    await decide(sellerId(request.params.id), {
      status: 'REJECTED',
      note: request.body.note,
      reviewedBy: request.auth!.email,
    });
    response.sendStatus(204);
  },
);