import { Router } from 'express';
import { getBrandBySlug, getPublicBrands } from '../controllers/brand.controller.js';

const router = Router();

router.get('/', getPublicBrands);
router.get('/:slug', getBrandBySlug);

export default router;
