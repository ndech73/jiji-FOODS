import { Router } from 'express';
import { restaurantsRouter } from '../modules/restaurants/restaurants.routes.js';
import { vendorRouter } from '../modules/vendor/vendor.routes.js';

export const apiRouter = Router();

apiRouter.use('/restaurants', restaurantsRouter);
apiRouter.use('/vendor', vendorRouter);