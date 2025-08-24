import { Router } from 'express';
import { addGuest } from '../controllers/guest.controller';

const router = Router();

router.post('/', addGuest);

export default router;
