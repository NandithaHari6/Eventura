"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const profile_controller_1 = require("../controllers/profile.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// This route is protected by the authMiddleware
router.get('/', auth_middleware_1.authMiddleware, profile_controller_1.getProfile);
exports.default = router;
