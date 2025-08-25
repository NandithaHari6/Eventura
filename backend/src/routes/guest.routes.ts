import { Router } from 'express';
import { addGuest, getGuests, updateGuest, deleteGuest } from '../controllers/guest.controller';

const router = Router();

router.get('/', getGuests);
router.post('/', addGuest);
router.put('/:guestId', updateGuest);
router.delete('/:guestId', deleteGuest);

export default router;
