import { Router } from 'express';
import {
  getProductBySlug,
  getPublicProducts,
  getRelatedProducts,
} from '../controllers/product.controller.js';
import {
  createProductReview,
  getProductReviews,
} from '../controllers/review.controller.js';
import { requireAuth } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', getPublicProducts);
router.get('/:id/related', getRelatedProducts);
router.get('/:productId/reviews', getProductReviews);
router.post('/:productId/reviews', requireAuth, createProductReview);
router.get('/:slug', getProductBySlug);

export default router;
