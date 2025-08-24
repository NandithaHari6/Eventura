import { Router } from 'express';
import { createEvent } from '../controllers/event.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authMiddleware, createEvent);

export default router;
