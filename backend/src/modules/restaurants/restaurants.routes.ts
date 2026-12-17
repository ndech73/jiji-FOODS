import { Router } from 'express';
import { prisma } from '../../config/prisma.js';

export const restaurantsRouter = Router();

// Public: only approved kitchens, and only meals that are not sold out
restaurantsRouter.get('/', async (_request, response) => {
  const restaurants = await prisma.restaurant.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      address: true,
      city: true,
      meals: {
        where: { isAvailable: true },
        select: {
          id: true,
          name: true,
          description: true,
          priceKes: true,
          imageUrl: true,
        },
        orderBy: { name: 'asc' },
      },
    },
    orderBy: { name: 'asc' },
  });

  response.json(
    restaurants.map((restaurant) => ({
      id: restaurant.id,
      name: restaurant.name,
      location: restaurant.city ?? restaurant.address ?? undefined,
      meals: restaurant.meals,
    })),
  );
});