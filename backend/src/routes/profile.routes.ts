import { Router } from 'express';
import { getProfile } from '../controllers/profile.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// This route is protected by the authMiddleware
router.get('/', authMiddleware, getProfile);

export default router;
