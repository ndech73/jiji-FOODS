import { Router } from 'express';
import { authRouter } from '../modules/auth/auth.routes.js';
import { restaurantsRouter } from '../modules/restaurants/restaurants.routes.js';
import { vendorRouter } from '../modules/vendor/vendor.routes.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/restaurants', restaurantsRouter);
apiRouter.use('/vendor', vendorRouter);
