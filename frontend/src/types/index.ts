export interface Guest {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  category: 'VIP' | 'Family' | 'Colleague' | 'Friend' | 'Manager' | 'Client' | 'Other';
  notes?: string;
  createdAt: Date;
}

export interface Event {
  id: string;
  name: string;
  type: 'formal' | 'informal';
  invitationType: 'email' | 'whatsapp';
  date: Date;
  venue?: string;
  description?: string;
  guestIds: string[];
  responses: EventResponse[];
  status: 'planning' | 'invitations-sent' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

export interface EventResponse {
  guestId: string;
  response: 'attending' | 'not-attending' | 'maybe' | 'no-response';
  message?: string;
  respondedAt?: Date;
}

export interface InvitationTemplate {
  id: string;
  type: 'formal' | 'informal';
  channel: 'email' | 'whatsapp';
  subject?: string; // For email
  content: string;
}

export interface AnalyticsData {
  totalEvents: number;
  totalGuests: number;
  totalResponses: number;
  responseRate: number;
  eventsByStatus: Record<string, number>;
  responsesByType: Record<string, number>;
}