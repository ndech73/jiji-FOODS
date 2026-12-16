import { Router } from 'express';
import { mealsRouter } from '../modules/meals/meals.routes.js';
import { restaurantsRouter } from '../modules/restaurants/restaurants.routes.js';
import { vendorRouter } from '../modules/vendor/vendor.routes.js';

export const apiRouter = Router();

apiRouter.use('/restaurants', restaurantsRouter);
apiRouter.use('/vendor/meals', mealsRouter);
apiRouter.use('/vendor', vendorRouter);