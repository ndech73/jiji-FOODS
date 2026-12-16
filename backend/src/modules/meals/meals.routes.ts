import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { authenticate } from '../../middleware/authenticate.js';
import { requireRole } from '../../middleware/require-role.js';
import { requireTrustedOrigin } from '../../middleware/require-trusted-origin.js';
import { validateBody } from '../../middleware/validate-body.js';
import { HttpError } from '../../lib/errors.js';

const newMealSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(300),
  priceKes: z.number().int().min(1).max(100_000),
});
const availabilitySchema = z.object({ isAvailable: z.boolean() });

const fields = {
  id: true,
  name: true,
  description: true,
  priceKes: true,
  isAvailable: true,
} as const;

// Only ever match meals that belong to the logged-in seller
const ownedBy = (userId: string) => ({ restaurant: { vendorProfile: { userId } } });

function mealId(value: unknown): string {
  const result = z.uuid().safeParse(value);
  if (!result.success) throw new HttpError(404, 'Meal not found');
  return result.data;
}

export const mealsRouter = Router();

mealsRouter.use(authenticate, requireRole('VENDOR'));

mealsRouter.get('/', async (request, response) => {
  const meals = await prisma.meal.findMany({
    where: ownedBy(request.auth!.userId),
    select: fields,
    orderBy: { createdAt: 'desc' },
  });
  response.json(meals);
});

mealsRouter.post(
  '/',
  requireTrustedOrigin,
  validateBody(newMealSchema),
  async (request, response) => {
    const vendor = await prisma.vendorProfile.findUnique({
      where: { userId: request.auth!.userId },
    });
    if (!vendor?.storeName) {
      throw new HttpError(400, 'Save your store name first');
    }

    // The seller's kitchen is made on their first meal. Hidden until approved
    const restaurant = await prisma.restaurant.upsert({
      where: { vendorProfileId_slug: { vendorProfileId: vendor.id, slug: 'main' } },
      create: { vendorProfileId: vendor.id, slug: 'main', name: vendor.storeName },
      update: { name: vendor.storeName },
    });

    const meal = await prisma.meal.create({
      data: { ...request.body, restaurantId: restaurant.id },
      select: fields,
    });
    response.status(201).json(meal);
  },
);

mealsRouter.patch(
  '/:id',
  requireTrustedOrigin,
  validateBody(availabilitySchema),
  async (request, response) => {
    const result = await prisma.meal.updateMany({
      where: { id: mealId(request.params.id), ...ownedBy(request.auth!.userId) },
      data: { isAvailable: request.body.isAvailable },
    });
    if (result.count === 0) throw new HttpError(404, 'Meal not found');
    response.sendStatus(204);
  },
);

mealsRouter.delete('/:id', requireTrustedOrigin, async (request, response) => {
  const result = await prisma.meal.deleteMany({
    where: { id: mealId(request.params.id), ...ownedBy(request.auth!.userId) },
  });
  if (result.count === 0) throw new HttpError(404, 'Meal not found');
  response.sendStatus(204);
});