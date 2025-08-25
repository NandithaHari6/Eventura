import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { Event } from '../entity/Event';
import { Guest } from '../entity/Guest';
import { Host } from '../entity/Host';
import { In } from 'typeorm';
import { SirenClient, RecipientChannel } from '@trysiren/node';

// Define repositories at the module level to be shared by all functions
const eventRepository = AppDataSource.getRepository(Event);
const guestRepository = AppDataSource.getRepository(Guest);
const hostRepository = AppDataSource.getRepository(Host);

export const createEvent = async (req: Request, res: Response) => {
    const { name, templateId, guestIds} = req.body;
    const hostId = req.auth?.id;

    if (!name || !templateId || !guestIds) {
        return res.status(400).json({ message: 'Name, templateId, and guestIds are required' });
    }

    if (!hostId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const apiToken = process.env.SIREN_API_KEY;
    if (!apiToken) {
        return res.status(500).json({ message: 'Siren API key is not configured' });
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


        const client = new SirenClient({
            apiToken: apiToken!,
            env: 'prod',
        });

        const getRes = await client.template.get();
        if (!getRes.data) {
            return res.status(500).json({ message: 'Failed to retrieve templates from Siren' });
        }
        const template = getRes.data.find(t => t.id === templateId);

        if (!template) {
            return res.status(404).json({ message: 'Template not found' });
        }

        event.templateVariables = template.variables;

        event.host = host;
        event.guests = guests;

        await eventRepository.save(event);

        res.status(201).json(event);
    } catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
};

export const getEventsByHost = async (req: Request, res: Response) => {
    const hostId = req.auth?.id;

    if (!hostId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
        const events = await eventRepository.find({
            where: { host: { id: hostId } },
            relations: ['guests']
        });
        res.status(200).json(events);
    } catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
};

export const getEventById = async (req: Request, res: Response) => {
    const { eventId } = req.params;
    const hostId = req.auth?.id;

    if (!hostId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
        const event = await eventRepository.findOne({
            where: { id: Number(eventId), host: { id: hostId } },
            relations: ['guests']
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        res.status(200).json(event);
    } catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
};

export const sendInvitations = async (req: Request, res: Response) => {
    const { eventId } = req.params;
    const hostId = req.auth?.id;

    if (!hostId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const apiToken = process.env.SIREN_API_KEY;
    if (!apiToken) {
        return res.status(500).json({ message: 'Siren API key is not configured' });
    }

    try {
        const event = await eventRepository.findOne({
            where: { id: Number(eventId) },
            relations: ['host', 'guests'],
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (event.host.id !== hostId) {
            return res.status(403).json({ message: 'Forbidden: You are not the host of this event' });
        }

        const client = new SirenClient({ apiToken, env: 'prod' });

        const getRes = await client.template.get();
        console.log('Get Templates Response:', getRes);

        if (!getRes.data) {
            return res.status(500).json({ message: 'Failed to retrieve templates from Siren' });
        }
        const template = getRes.data.find(t => t.id === event.templateId);

        if (!template) {
            return res.status(404).json({ message: 'Template not found for this event' });
        }

        const emailPromises = event.guests
            .filter(guest => guest.email)
            .map(guest => {
                return client.message.send({
                    recipientValue: guest.email!,
                    channel: RecipientChannel.EMAIL,
                    templateName: template.name,
                    templateVariables: { ...guest.templateData } 
                });
            });

        await Promise.all(emailPromises);

        res.status(200).json({ message: `Invitations sent to ${emailPromises.length} guests.` });

    } catch (error) {
        console.error('Siren API Error:', error);
        res.status(500).json({ message: 'Failed to send invitations', error });
    }
};

export const getTemplateVariables = async (req: Request, res: Response) => {
    const { templateId } = req.params;
    const hostId = req.auth?.id;

    if (!hostId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const apiToken = process.env.SIREN_API_KEY;
    if (!apiToken) {
        return res.status(500).json({ message: 'Siren API key is not configured' });
    }

    try {
        const client = new SirenClient({
            apiToken: apiToken!,
            env: 'prod',
        });

        const getRes = await client.template.get();
        if (!getRes.data) {
            return res.status(500).json({ message: 'Failed to retrieve templates from Siren' });
        }
        const template = getRes.data.find(t => t.id === templateId);

        if (!template) {
            return res.status(404).json({ message: 'Template not found' });
        }

        res.status(200).json(template.variables);
    } catch (error) {
        console.error('Error fetching template variables:', error);
        res.status(500).json({ message: 'Internal server error', error });
    }
};

export const createTemplate = async (req: Request, res: Response) => {
    const hostId = req.auth?.id;
    const templateData = req.body; // Expect the entire template definition in the body

    if (!hostId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const apiToken = process.env.SIREN_API_KEY;
    if (!apiToken) {
        return res.status(500).json({ message: 'Siren API key is not configured' });
    }

    try {
        const client = new SirenClient({
            apiToken: apiToken!,
            env: 'prod',
        });

        // 1. Create the template
        const createRes = await client.template.create(templateData);
        if (!createRes.templateId) {
            return res.status(500).json({ message: 'Failed to create template in Siren', error: createRes });
        }

        // 2. Publish the template
        const publishRes = await client.template.publish(createRes.templateId);
        if (!publishRes.id) {
            // Log the error but still return the created template, as it's created even if not published
            console.error('Failed to publish template:', publishRes);
        }

        res.status(201).json({ message: 'Template created and published successfully', templateId: createRes.templateId });

    } catch (error) {
        console.error('Error creating template:', error);
        res.status(500).json({ message: 'Internal server error', error });
    }
};

export const getHostTemplates = async (req: Request, res: Response) => {
    const hostId = req.auth?.id;

    if (!hostId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const apiToken = process.env.SIREN_API_KEY;
    if (!apiToken) {
        return res.status(500).json({ message: 'Siren API key is not configured' });
    }

    try {
        // Find all unique templateIds associated with events created by this host
        const events = await eventRepository.find({
            where: { host: { id: hostId } },
            select: ['templateId'],
        });

        const hostTemplateIds = [...new Set(events.map(event => event.templateId))];

        const client = new SirenClient({
            apiToken: apiToken!,
            env: 'prod',
        });

        const getRes = await client.template.get();
        if (!getRes.data) {
            return res.status(500).json({ message: 'Failed to retrieve templates from Siren' });
        }

        // Filter templates to only include those created by or associated with this host
        const hostTemplates = getRes.data.filter(template => hostTemplateIds.includes(template.id));

        res.status(200).json(hostTemplates);

    } catch (error) {
        console.error('Error fetching host templates:', error);
        res.status(500).json({ message: 'Internal server error', error });
    }
};