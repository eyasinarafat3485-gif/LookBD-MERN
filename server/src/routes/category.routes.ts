import { Router } from 'express';
import {
  getCategoryBySlug,
  getPublicCategories,
} from '../controllers/category.controller.js';

const router = Router();

router.get('/', getPublicCategories);
router.get('/:slug', getCategoryBySlug);

export default router;
