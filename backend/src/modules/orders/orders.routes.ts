import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireRole } from '../../middleware/require-role.js';
import { requireTrustedOrigin } from '../../middleware/require-trusted-origin.js';
import { validateBody } from '../../middleware/validate-body.js';
import { HttpError } from '../../lib/errors.js';
import { withRider } from '../rider/rider-card.js';

// The browser says WHAT and HOW MANY. Prices always come from our database
const orderSchema = z.object({
  requestId: z.uuid(), // stops a double tap making two orders
  restaurantId: z.uuid(),
  phone: z.string().trim().regex(/^(\+254|0)[17]\d{8}$/, 'Enter a Kenyan phone number'),
  address: z.string().trim().min(5).max(300),
  items: z
    .array(z.object({ mealId: z.uuid(), quantity: z.number().int().min(1).max(20) }))
    .min(1)
    .max(30),
});

const fields = {
  id: true,
  status: true,
  totalKes: true,
  createdAt: true,
  restaurant: { select: { name: true } },
  items: { select: { id: true, name: true, priceKes: true, quantity: true } },
} as const;

export const ordersRouter = Router();

ordersRouter.use(authenticate, requireRole('CUSTOMER'));

ordersRouter.get('/', async (request, response) => {
  const orders = await prisma.order.findMany({
    where: { customerId: request.auth!.userId },
    select: { ...fields, riderId: true },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  response.json(await withRider(orders));
});

ordersRouter.post(
  '/',
  requireTrustedOrigin,
  validateBody(orderSchema),
  async (request, response) => {
    const { userId, email, name, role } = request.auth!;
    const { requestId, restaurantId, phone, address, items } = request.body;

    const existing = await prisma.order.findFirst({
      where: { id: requestId, customerId: userId },
      select: fields,
    });
    if (existing) {
      response.json(existing);
      return;
    }

    const meals = await prisma.meal.findMany({
      where: {
        id: { in: items.map((item) => item.mealId) },
        restaurantId,
        isAvailable: true,
        restaurant: { isActive: true },
      },
    });

    const lines = items.map((item) => {
      const meal = meals.find((found) => found.id === item.mealId);
      if (!meal) {
        throw new HttpError(409, 'A meal is no longer available. Refresh the page.');
      }
      return {
        mealId: meal.id,
        name: meal.name,
        priceKes: meal.priceKes,
        quantity: item.quantity,
      };
    });
    if (new Set(lines.map((line) => line.mealId)).size !== lines.length) {
      throw new HttpError(400, 'Each meal can only be listed once');
    }

    await prisma.user.upsert({
      where: { id: userId },
      create: { id: userId, email, name: name.slice(0, 120), role },
      update: {},
    });

    const order = await prisma.order.create({
      data: {
        id: requestId,
        customerId: userId,
        restaurantId,
        phone,
        address,
        totalKes: lines.reduce((sum, line) => sum + line.priceKes * line.quantity, 0),
        items: { create: lines },
      },
      select: fields,
    });
    response.status(201).json(order);
  },
);