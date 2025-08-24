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
exports.createEvent = void 0;
const data_source_1 = require("../data-source");
const Event_1 = require("../entity/Event");
const Guest_1 = require("../entity/Guest");
const Host_1 = require("../entity/Host");
const typeorm_1 = require("typeorm");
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
