import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderByNumber,
  requestTrackingOtp,
  verifyTrackingOtp,
} from '../controllers/order.controller.js';
import { optionalAuth, requireAuth } from '../middlewares/authMiddleware.js';
import { trackingRateLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

router.post('/', optionalAuth, createOrder);
router.post('/track/request-otp', trackingRateLimiter, requestTrackingOtp);
router.post('/track/verify-otp', trackingRateLimiter, verifyTrackingOtp);

router.get('/my', requireAuth, getMyOrders);
router.get('/:orderNumber', requireAuth, getOrderByNumber);

export default router;
