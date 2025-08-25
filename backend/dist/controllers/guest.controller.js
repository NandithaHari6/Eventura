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
exports.deleteGuest = exports.updateGuest = exports.addGuest = exports.getGuests = void 0;
const data_source_1 = require("../data-source");
const Guest_1 = require("../entity/Guest");
const guestRepository = data_source_1.AppDataSource.getRepository(Guest_1.Guest);
const getGuests = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const guests = yield guestRepository.find();
        res.status(200).json(guests);
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
});
exports.getGuests = getGuests;
const addGuest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, email, phone_number, templateData } = req.body;
    if (!name) {
        return res.status(400).json({ message: 'Guest name is required' });
    }
    try {
        const guest = new Guest_1.Guest();
        guest.name = name;
        guest.email = email;
        guest.phone_number = phone_number;
        guest.templateData = templateData;
        yield guestRepository.save(guest);
        res.status(201).json(guest);
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
});
exports.addGuest = addGuest;
const updateGuest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { guestId } = req.params;
    const { name, email, phone_number, templateData } = req.body;
    try {
        const guest = yield guestRepository.findOneBy({ id: Number(guestId) });
        if (!guest) {
            return res.status(404).json({ message: 'Guest not found' });
        }
        if (name)
            guest.name = name;
        if (email)
            guest.email = email;
        if (phone_number)
            guest.phone_number = phone_number;
        if (templateData)
            guest.templateData = templateData;
        yield guestRepository.save(guest);
        res.status(200).json(guest);
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
});
exports.updateGuest = updateGuest;
const deleteGuest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { guestId } = req.params;
    try {
        const guest = yield guestRepository.findOneBy({ id: Number(guestId) });
        if (!guest) {
            return res.status(404).json({ message: 'Guest not found' });
        }
        yield guestRepository.remove(guest);
        res.status(204).send();
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
});
exports.deleteGuest = deleteGuest;
