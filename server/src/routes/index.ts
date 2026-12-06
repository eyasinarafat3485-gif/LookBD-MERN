// import { Router } from 'express';
// import adminRoutes from './admin.routes.js';
// import authRoutes from './auth.routes.js';
// import brandRoutes from './brand.routes.js';
// import cartRoutes from './cart.routes.js';
// import categoryRoutes from './category.routes.js';
// import couponRoutes from './coupon.routes.js';
// import healthRoutes from './health.routes.js';
// import orderRoutes from './order.routes.js';
// import productRoutes from './product.routes.js';

// const v1Router = Router();

// v1Router.use('/health', healthRoutes);
// v1Router.use('/auth', authRoutes);
// v1Router.use('/categories', categoryRoutes);
// v1Router.use('/brands', brandRoutes);
// v1Router.use('/products', productRoutes);
// v1Router.use('/cart', cartRoutes);
// v1Router.use('/coupons', couponRoutes);
// v1Router.use('/orders', orderRoutes);
// v1Router.use('/admin', adminRoutes);

// export default v1Router;

import { Router } from 'express';
import { getAllReviews } from '../controllers/review.controller.js';
import adminRoutes from './admin.routes.js';
import authRoutes from './auth.routes.js';
import brandRoutes from './brand.routes.js';
import cartRoutes from './cart.routes.js';
import categoryRoutes from './category.routes.js';
import couponRoutes from './coupon.routes.js';
import healthRoutes from './health.routes.js';
import orderRoutes from './order.routes.js';
import productRoutes from './product.routes.js';

const v1Router = Router();

v1Router.use('/health', healthRoutes);
v1Router.use('/auth', authRoutes);
v1Router.use('/categories', categoryRoutes);
v1Router.use('/brands', brandRoutes);
v1Router.use('/products', productRoutes);
v1Router.get('/reviews', getAllReviews);
v1Router.use('/cart', cartRoutes);
v1Router.use('/coupons', couponRoutes);
v1Router.use('/orders', orderRoutes);
v1Router.use('/admin', adminRoutes);

export default v1Router;