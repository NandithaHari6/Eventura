"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const guest_controller_1 = require("../controllers/guest.controller");
const router = (0, express_1.Router)();
router.post('/', guest_controller_1.addGuest);
router.put('/:guestId', guest_controller_1.updateGuest);
exports.default = router;
