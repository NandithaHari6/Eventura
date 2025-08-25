export interface Guest {
  id: string;
  name: string;
  email?: string;
  phone_number?: string;
  category: 'VIP' | 'Family' | 'Colleague' | 'Friend' | 'Manager' | 'Client' | 'Other';
  notes?: string;
  createdAt: Date;
}

export interface Event {
  id: string;
  name: string;
  date: Date;
  venue?: string;
  description?: string;
  templateId: string;
  guests: Guest[];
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