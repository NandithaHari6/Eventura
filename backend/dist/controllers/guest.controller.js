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
exports.addGuest = void 0;
const data_source_1 = require("../data-source");
const Guest_1 = require("../entity/Guest");
const guestRepository = data_source_1.AppDataSource.getRepository(Guest_1.Guest);
const addGuest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, email, phone_number } = req.body;
    if (!name) {
        return res.status(400).json({ message: 'Guest name is required' });
    }
    try {
        const guest = new Guest_1.Guest();
        guest.name = name;
        guest.email = email;
        guest.phone_number = phone_number;
        yield guestRepository.save(guest);
        res.status(201).json(guest);
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error', error });
    }
});
exports.addGuest = addGuest;
