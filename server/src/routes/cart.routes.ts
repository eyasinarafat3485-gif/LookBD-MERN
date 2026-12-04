import { Router } from 'express';
import {
  addCartItem,
  getMyCart,
  mergeCart,
  removeCartItem,
  updateCartItem,
  validateCartItems,
} from '../controllers/cart.controller.js';
import { requireAuth } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/validate', validateCartItems);

router.use(requireAuth);
router.get('/', getMyCart);
router.post('/items', addCartItem);
router.patch('/items/:productId', updateCartItem);
router.delete('/items/:productId', removeCartItem);
router.post('/merge', mergeCart);

export default router;
