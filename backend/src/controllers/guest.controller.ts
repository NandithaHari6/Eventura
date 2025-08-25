import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { Guest } from '../entity/Guest';

const guestRepository = AppDataSource.getRepository(Guest);

export const getGuests = async (req: Request, res: Response) => {
    try {
        const guests = await guestRepository.find();
        res.status(200).json(guests);
    } catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
};

export const addGuest = async (req: Request, res: Response) => {
    const { name, email, phone_number, templateData } = req.body;

    if (!name) {
        return res.status(400).json({ message: 'Guest name is required' });
    }

    try {
        const guest = new Guest();
        guest.name = name;
        guest.email = email;
        guest.phone_number = phone_number;
        guest.templateData = templateData;

        await guestRepository.save(guest);

        res.status(201).json(guest);
    } catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
};

export const updateGuest = async (req: Request, res: Response) => {
    const { guestId } = req.params;
    const { name, email, phone_number, templateData } = req.body;

    try {
        const guest = await guestRepository.findOneBy({ id: Number(guestId) });

        if (!guest) {
            return res.status(404).json({ message: 'Guest not found' });
        }

        if (name) guest.name = name;
        if (email) guest.email = email;
        if (phone_number) guest.phone_number = phone_number;
        if (templateData) guest.templateData = templateData;

        await guestRepository.save(guest);

        res.status(200).json(guest);
    } catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
};

export const deleteGuest = async (req: Request, res: Response) => {
    const { guestId } = req.params;

    try {
        const guest = await guestRepository.findOneBy({ id: Number(guestId) });

        if (!guest) {
            return res.status(404).json({ message: 'Guest not found' });
        }

        await guestRepository.remove(guest);

        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
};
