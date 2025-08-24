import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { Guest } from '../entity/Guest';

const guestRepository = AppDataSource.getRepository(Guest);

export const addGuest = async (req: Request, res: Response) => {
    const { name, email, phone_number } = req.body;

    if (!name) {
        return res.status(400).json({ message: 'Guest name is required' });
    }

    try {
        const guest = new Guest();
        guest.name = name;
        guest.email = email;
        guest.phone_number = phone_number;

        await guestRepository.save(guest);

        res.status(201).json(guest);
    } catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
};
