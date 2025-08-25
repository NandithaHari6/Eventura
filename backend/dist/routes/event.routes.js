"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const event_controller_1 = require("../controllers/event.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// Route to get all events by host
router.get('/', auth_middleware_1.authMiddleware, event_controller_1.getEventsByHost);
// Route to get an event by ID
router.get('/:eventId', auth_middleware_1.authMiddleware, event_controller_1.getEventById);
// Route to create a new event
router.post('/', auth_middleware_1.authMiddleware, event_controller_1.createEvent);
// Route to send invitations for a specific event
router.post('/:eventId/send-invitations', auth_middleware_1.authMiddleware, event_controller_1.sendInvitations);
// Route to get template variables for a specific template ID
router.get('/:eventId/template-variables/:templateId', auth_middleware_1.authMiddleware, event_controller_1.getTemplateVariables);
// Route to create a new Siren template
router.post('/templates', auth_middleware_1.authMiddleware, event_controller_1.createTemplate);
// Route to get all templates associated with the host
router.get('/host-templates', auth_middleware_1.authMiddleware, event_controller_1.getHostTemplates);
exports.default = router;
