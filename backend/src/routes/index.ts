import { Router } from 'express';
import { adminRouter } from '../modules/admin/admin.routes.js';
import { customerRouter } from '../modules/customer/customer.routes.js';
import { mealsRouter } from '../modules/meals/meals.routes.js';
import { ordersRouter } from '../modules/orders/orders.routes.js';
import { riderProfileRouter } from '../modules/rider/rider-profile.routes.js';
import { riderRouter } from '../modules/rider/rider.routes.js';
import { restaurantsRouter } from '../modules/restaurants/restaurants.routes.js';
import { vendorOrdersRouter } from '../modules/vendor/vendor-orders.routes.js';
import { vendorRouter } from '../modules/vendor/vendor.routes.js';
import { vendorStatsRouter } from '../modules/vendor/vendor-stats.routes.js';

export const apiRouter = Router();

apiRouter.use('/restaurants', restaurantsRouter);
apiRouter.use('/orders', ordersRouter);
apiRouter.use('/admin', adminRouter);
apiRouter.use('/vendor/meals', mealsRouter);
apiRouter.use('/vendor/orders', vendorOrdersRouter);
apiRouter.use('/vendor/stats', vendorStatsRouter);
apiRouter.use('/vendor', vendorRouter);
apiRouter.use('/rider/orders', riderRouter);
apiRouter.use('/rider', riderProfileRouter);
apiRouter.use('/customer', customerRouter);