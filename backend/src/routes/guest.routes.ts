import { Router } from 'express';
import { addGuest, updateGuest } from '../controllers/guest.controller';

const router = Router();

router.post('/', addGuest);
router.put('/:guestId', updateGuest);

export default router;
