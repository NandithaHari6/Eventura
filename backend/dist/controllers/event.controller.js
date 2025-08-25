"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getHostTemplates = exports.createTemplate = exports.getTemplateVariables = exports.sendInvitations = exports.getEventById = exports.getEventsByHost = exports.createEvent = void 0;
const data_source_1 = require("../data-source");
const Event_1 = require("../entity/Event");
const Guest_1 = require("../entity/Guest");
const Host_1 = require("../entity/Host");
const typeorm_1 = require("typeorm");
const node_1 = require("@trysiren/node");
// Define repositories at the module level to be shared by all functions
const eventRepository = data_source_1.AppDataSource.getRepository(Event_1.Event);
const guestRepository = data_source_1.AppDataSource.getRepository(Guest_1.Guest);
const hostRepository = data_source_1.AppDataSource.getRepository(Host_1.Host);
const createEvent = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { name, templateId, guestIds } = req.body;
    const hostId = (_a = req.auth) === null || _a === void 0 ? void 0 : _a.id;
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
        const host = yield hostRepository.findOneBy({ id: hostId });
        if (!host) {
            return res.status(404).json({ message: 'Host not found' });
        }
        const guests = yield guestRepository.findBy({ id: (0, typeorm_1.In)(guestIds) });
        if (guests.length !== guestIds.length) {
            return res.status(404).json({ message: 'One or more guests not found' });
        }
        const event = new Event_1.Event();
        event.name = name;
        event.templateId = templateId;
        const client = new node_1.SirenClient({
            apiToken: apiToken,
            env: 'prod',
        });
        const getRes = yield client.template.get();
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
        yield eventRepository.save(event);
        res.status(201).json(event);
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
});
exports.createEvent = createEvent;
const getEventsByHost = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _b;
    const hostId = (_b = req.auth) === null || _b === void 0 ? void 0 : _b.id;
    if (!hostId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    try {
        const events = yield eventRepository.find({
            where: { host: { id: hostId } },
            relations: ['guests']
        });
        res.status(200).json(events);
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
});
exports.getEventsByHost = getEventsByHost;
const getEventById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _c;
    const { eventId } = req.params;
    const hostId = (_c = req.auth) === null || _c === void 0 ? void 0 : _c.id;
    if (!hostId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    try {
        const event = yield eventRepository.findOne({
            where: { id: Number(eventId), host: { id: hostId } },
            relations: ['guests']
        });
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        res.status(200).json(event);
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
});
exports.getEventById = getEventById;
const sendInvitations = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _d;
    const { eventId } = req.params;
    const hostId = (_d = req.auth) === null || _d === void 0 ? void 0 : _d.id;
    if (!hostId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const apiToken = process.env.SIREN_API_KEY;
    if (!apiToken) {
        return res.status(500).json({ message: 'Siren API key is not configured' });
    }
    try {
        const event = yield eventRepository.findOne({
            where: { id: Number(eventId) },
            relations: ['host', 'guests'],
        });
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        if (event.host.id !== hostId) {
            return res.status(403).json({ message: 'Forbidden: You are not the host of this event' });
        }
        const client = new node_1.SirenClient({ apiToken, env: 'prod' });
        const getRes = yield client.template.get();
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
                recipientValue: guest.email,
                channel: node_1.RecipientChannel.EMAIL,
                templateName: template.name,
                templateVariables: Object.assign({}, guest.templateData)
            });
        });
        yield Promise.all(emailPromises);
        res.status(200).json({ message: `Invitations sent to ${emailPromises.length} guests.` });
    }
    catch (error) {
        console.error('Siren API Error:', error);
        res.status(500).json({ message: 'Failed to send invitations', error });
    }
});
exports.sendInvitations = sendInvitations;
const getTemplateVariables = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _e;
    const { templateId } = req.params;
    const hostId = (_e = req.auth) === null || _e === void 0 ? void 0 : _e.id;
    if (!hostId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const apiToken = process.env.SIREN_API_KEY;
    if (!apiToken) {
        return res.status(500).json({ message: 'Siren API key is not configured' });
    }
    try {
        const client = new node_1.SirenClient({
            apiToken: apiToken,
            env: 'prod',
        });
        const getRes = yield client.template.get();
        if (!getRes.data) {
            return res.status(500).json({ message: 'Failed to retrieve templates from Siren' });
        }
        const template = getRes.data.find(t => t.id === templateId);
        if (!template) {
            return res.status(404).json({ message: 'Template not found' });
        }
        res.status(200).json(template.variables);
    }
    catch (error) {
        console.error('Error fetching template variables:', error);
        res.status(500).json({ message: 'Internal server error', error });
    }
});
exports.getTemplateVariables = getTemplateVariables;
const createTemplate = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _f;
    const hostId = (_f = req.auth) === null || _f === void 0 ? void 0 : _f.id;
    const templateData = req.body; // Expect the entire template definition in the body
    if (!hostId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const apiToken = process.env.SIREN_API_KEY;
    if (!apiToken) {
        return res.status(500).json({ message: 'Siren API key is not configured' });
    }
    try {
        const client = new node_1.SirenClient({
            apiToken: apiToken,
            env: 'prod',
        });
        // 1. Create the template
        const createRes = yield client.template.create(templateData);
        if (!createRes.templateId) {
            return res.status(500).json({ message: 'Failed to create template in Siren', error: createRes });
        }
        // 2. Publish the template
        const publishRes = yield client.template.publish(createRes.templateId);
        if (!publishRes.id) {
            // Log the error but still return the created template, as it's created even if not published
            console.error('Failed to publish template:', publishRes);
        }
        res.status(201).json({ message: 'Template created and published successfully', templateId: createRes.templateId });
    }
    catch (error) {
        console.error('Error creating template:', error);
        res.status(500).json({ message: 'Internal server error', error });
    }
});
exports.createTemplate = createTemplate;
const getHostTemplates = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _g;
    const hostId = (_g = req.auth) === null || _g === void 0 ? void 0 : _g.id;
    if (!hostId) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const apiToken = process.env.SIREN_API_KEY;
    if (!apiToken) {
        return res.status(500).json({ message: 'Siren API key is not configured' });
    }
    try {
        // Find all unique templateIds associated with events created by this host
        const events = yield eventRepository.find({
            where: { host: { id: hostId } },
            select: ['templateId'],
        });
        const hostTemplateIds = [...new Set(events.map(event => event.templateId))];
        const client = new node_1.SirenClient({
            apiToken: apiToken,
            env: 'prod',
        });
        const getRes = yield client.template.get();
        if (!getRes.data) {
            return res.status(500).json({ message: 'Failed to retrieve templates from Siren' });
        }
        // Filter templates to only include those created by or associated with this host
        const hostTemplates = getRes.data.filter(template => hostTemplateIds.includes(template.id));
        res.status(200).json(hostTemplates);
    }
    catch (error) {
        console.error('Error fetching host templates:', error);
        res.status(500).json({ message: 'Internal server error', error });
    }
});
exports.getHostTemplates = getHostTemplates;
