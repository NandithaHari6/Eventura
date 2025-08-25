import { Router } from 'express';
import { createEvent, sendInvitations, getTemplateVariables, createTemplate, getHostTemplates, getEventsByHost, getEventById } from '../controllers/event.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Route to get all events by host
router.get('/', authMiddleware, getEventsByHost);

// Route to get an event by ID
router.get('/:eventId', authMiddleware, getEventById);

// Route to create a new event
router.post('/', authMiddleware, createEvent);

// Route to send invitations for a specific event
router.post('/:eventId/send-invitations', authMiddleware, sendInvitations);

// Route to get template variables for a specific template ID
router.get('/:eventId/template-variables/:templateId', authMiddleware, getTemplateVariables);

// Route to create a new Siren template
router.post('/templates', authMiddleware, createTemplate);

// Route to get all templates associated with the host
router.get('/host-templates', authMiddleware, getHostTemplates);

export default router;
