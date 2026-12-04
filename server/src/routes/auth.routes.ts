import { Router } from 'express';
import {
  getCurrentProfile,
  updateCurrentProfile,
  verifyAdminAccess,
} from '../controllers/user.controller.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/me', requireAuth, getCurrentProfile);
router.patch('/profile', requireAuth, updateCurrentProfile);
router.get('/admin-check', requireAuth, requireRole('admin'), verifyAdminAccess);

export default router;
