import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { Event } from '../entity/Event';
import { Guest } from '../entity/Guest';
import { Host } from '../entity/Host';
import { In } from 'typeorm';

const eventRepository = AppDataSource.getRepository(Event);
const guestRepository = AppDataSource.getRepository(Guest);
const hostRepository = AppDataSource.getRepository(Host);

export const createEvent = async (req: Request, res: Response) => {
    const { name, templateId, guestIds } = req.body;
    const hostId = req.auth?.id;

    if (!name || !templateId || !guestIds) {
        return res.status(400).json({ message: 'Name, templateId, and guestIds are required' });
    }

    if (!hostId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
        const host = await hostRepository.findOneBy({ id: hostId });
        if (!host) {
            return res.status(404).json({ message: 'Host not found' });
        }

        const guests = await guestRepository.findBy({ id: In(guestIds) });
        if (guests.length !== guestIds.length) {
            return res.status(404).json({ message: 'One or more guests not found' });
        }

        const event = new Event();
        event.name = name;
        event.templateId = templateId;
        event.host = host;
        event.guests = guests;

        await eventRepository.save(event);

        res.status(201).json(event);
    } catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
};
