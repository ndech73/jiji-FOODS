import { Router } from 'express';
import { prisma } from '../../config/prisma.js';

export const restaurantsRouter = Router();

restaurantsRouter.get('/', async (_request, response) => {
  const restaurants = await prisma.restaurant.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      address: true,
      city: true,
    },
    orderBy: { name: 'asc' },
  });

  response.json(
    restaurants.map((restaurant) => ({
      id: restaurant.id,
      name: restaurant.name,
      location: restaurant.city ?? restaurant.address ?? undefined,
    })),
  );
});
