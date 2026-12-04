import { Router } from 'express';
import {
  createAdminBrand,
  deleteAdminBrand,
  getAdminBrands,
  updateAdminBrand,
} from '../controllers/brand.controller.js';
import {
  createAdminCategory,
  deleteAdminCategory,
  getAdminCategories,
  updateAdminCategory,
} from '../controllers/category.controller.js';
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminProducts,
  updateAdminProduct,
} from '../controllers/product.controller.js';
import { uploadAdminImage } from '../controllers/upload.controller.js';
import { getDashboardStats } from '../controllers/admin.controller.js';
import {
  createAdminCoupon,
  deleteAdminCoupon,
  getAdminCoupons,
  updateAdminCoupon,
} from '../controllers/coupon.controller.js';
import { getAdminUsers, updateAdminUser } from '../controllers/user.controller.js';
import {
  getAdminOrders,
  updateAdminOrderStatus,
} from '../controllers/order.controller.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';
import { uploadSingleImage } from '../middlewares/uploadMiddleware.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

// Cloudinary Image Upload
router.post('/upload', uploadSingleImage, uploadAdminImage);

// Products
router.get('/products', getAdminProducts);
router.post('/products', createAdminProduct);
router.patch('/products/:id', updateAdminProduct);
router.delete('/products/:id', deleteAdminProduct);

// Categories
router.get('/categories', getAdminCategories);
router.post('/categories', createAdminCategory);
router.patch('/categories/:id', updateAdminCategory);
router.delete('/categories/:id', deleteAdminCategory);

// Brands
router.get('/brands', getAdminBrands);
router.post('/brands', createAdminBrand);
router.patch('/brands/:id', updateAdminBrand);
router.delete('/brands/:id', deleteAdminBrand);

// Dashboard Stats
router.get('/stats', getDashboardStats);

// Orders
router.get('/orders', getAdminOrders);
router.patch('/orders/:id/status', updateAdminOrderStatus);

// Users
router.get('/users', getAdminUsers);
router.patch('/users/:id', updateAdminUser);

// Coupons
router.get('/coupons', getAdminCoupons);
router.post('/coupons', createAdminCoupon);
router.patch('/coupons/:id', updateAdminCoupon);
router.delete('/coupons/:id', deleteAdminCoupon);

export default router;
