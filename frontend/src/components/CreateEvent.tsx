import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/enhanced-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Guest } from '@/types';
import { 
  Calendar, 
  MapPin, 
  Users, 
  Mail, 
  MessageSquare,
  Filter,
  X,
  Plus,
  PartyPopper
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL;

interface CreateEventProps {
  setCurrentView: (view: string) => void;
  guests: Guest[];
  selectedGuests: string[];
  setSelectedGuests: React.Dispatch<React.SetStateAction<string>>;
}

const CreateEvent: React.FC<CreateEventProps> = ({ setCurrentView, guests, selectedGuests, setSelectedGuests }) => {
  const { toast } = useToast();

  const [eventData, setEventData] = useState({
    name: '',
    date: '',
    time: '',
    venue: '',
    description: '',
    type: 'formal' as 'formal' | 'informal',
    invitationType: 'email' as 'email' | 'whatsapp'
  });

  const [filterCategory, setFilterCategory] = useState<string>('all');

  const categories: Guest['category'][] = ['VIP', 'Family', 'Colleague', 'Friend', 'Manager', 'Client', 'Other'];

  const filteredGuests = guests.filter(guest => 
    filterCategory === 'all' || guest.category === filterCategory
  );

  const handleGuestToggle = (guestId: string) => {
    setSelectedGuests(prev => 
      prev.includes(guestId) 
        ? prev.filter(id => id !== guestId)
        : [...prev, guestId]
    );
  };

  const handleSelectAllFiltered = () => {
    const filteredIds = filteredGuests.map(g => g.id);
    const allSelected = filteredIds.every(id => selectedGuests.includes(id));
    
    if (allSelected) {
      setSelectedGuests(prev => prev.filter(id => !filteredIds.includes(id)));
    } else {
      setSelectedGuests(prev => [...new Set([...prev, ...filteredIds])]);
    }
  };

  const handleCreateEvent = async () => {
    if (!eventData.name || !eventData.date || selectedGuests.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please provide event name, date, and select at least one guest.",
        variant: "destructive"
      });
      return;
    }

    const token = localStorage.getItem('eventura_token');
    if (!token) {
      toast({
        title: "Authentication Error",
        description: "You must be logged in to create an event.",
        variant: "destructive"
      });
      return;
    }

    // 1. Create Template
    const invitationPreview = getInvitationPreview();
    if (!invitationPreview) {
      toast({
        title: "Template Error",
        description: "Could not generate invitation preview.",
        variant: "destructive"
      });
      return;
    }

    const templatePayload = {
      name: `${eventData.name}`,
      description: `Invitation template for ${eventData.name}`,
      tagNames: [eventData.type, "eventura"],
      variables: [
        { name: "guest_name", defaultValue: "Guest" },
        { name: "event_name", defaultValue: eventData.name },
        { name: "event_date", defaultValue: eventData.date },
        { name: "event_time", defaultValue: eventData.time },
        { name: "event_venue", defaultValue: eventData.venue },
        { name: "event_description", defaultValue: eventData.description },
      ],
      configurations: {
        EMAIL: {
          subject: invitationPreview.subject,
          channel: "EMAIL",
          body: invitationPreview.content,
          isRawHTML: true,
          isPlainText: false
        }
      }
    };

    try {
      const templateResponse = await fetch(`${API_URL}/events/templates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(templatePayload)
      });

      if (!templateResponse.ok) {
        throw new Error('Failed to create template');
      }

      const template = await templateResponse.json();
      const templateId = template.templateId;

      // 2. Create Event
      const eventDateTime = new Date(`${eventData.date}T${eventData.time || '12:00'}`);
      const eventPayload = {
        name: eventData.name,
      
        guestIds: selectedGuests,
        templateId: templateId
      };

      const eventResponse = await fetch(`${API_URL}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(eventPayload)
      });

      if (!eventResponse.ok) {
        throw new Error('Failed to create event');
      }

      const event = await eventResponse.json();
      const eventId = event.id;

      // 3. Send Invitations
      const sendInvitationsResponse = await fetch(`${API_URL}/events/${eventId}/send-invitations`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!sendInvitationsResponse.ok) {
        throw new Error('Failed to send invitations');
      }

      // Reset form
      setEventData({
        name: '',
        date: '',
        time: '',
        venue: '',
        description: '',
        type: 'formal',
        invitationType: 'email'
      });
      setSelectedGuests([]);

      toast({
        title: "Event Created & Invitations Sent! 🚀",
        description: `${eventData.name} has been created and invitations have been sent to ${selectedGuests.length} guests.`,
      });

      // Navigate to events list
      setCurrentView('events');

    } catch (error) {
      console.error('Failed to create event:', error);
      toast({
        title: "Event Creation Failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    }
  };

  const getSelectedGuestsByCategory = () => {
    const selected = guests.filter(g => selectedGuests.includes(g.id));
    const grouped = selected.reduce((acc, guest) => {
      if (!acc[guest.category]) acc[guest.category] = [];
      acc[guest.category].push(guest);
      return acc;
    }, {} as Record<string, Guest[]>);
    return grouped;
  };

  const getInvitationPreview = () => {
    const templates = {
      formal: {
        email: {
          subject: `Invitation to ${eventData.name}`,
          content: `Dear {{guest_name}},\n\nYou are cordially invited to {{event_name}}.\n\nEvent Details:\n📅 Date: {{event_date}}\n⏰ Time: {{event_time}}\n📍 Venue: {{event_venue}}\n\n{{event_description}}\n\nPlease confirm your attendance by replying to this invitation.\n\nBest regards,\n[Your Name]`
        },
        whatsapp: {
          content: `🎉 *{{event_name}}*\n\nDear {{guest_name}},\n\nYou're invited to join us for a special event!\n\n📅 *Date:* {{event_date}}\n⏰ *Time:* {{event_time}}\n📍 *Venue:* {{event_venue}}\n\n{{event_description}}\n\nPlease reply with your attendance confirmation.\n\nLooking forward to seeing you! ✨`
        }
      },
      informal: {
        email: {
          subject: `You're Invited: ${eventData.name}! 🎉`,
          content: `Hey {{guest_name}}!\n\nYou're invited to {{event_name}}! \n\nHere are the deets:\n📅 {{event_date}}\n⏰ {{event_time}}\n📍 {{event_venue}}\n\n{{event_description}}\n\nLet me know if you can make it!\n\nCheers! 🥳`
        },
        whatsapp: {
          content: `🎉 *{{event_name}}*\n\nHey {{guest_name}}! \n\nYou're invited to my event! 🥳\n\n📅 *When:* {{event_date}} at {{event_time}}\n📍 *Where:* {{event_venue}}\n\n{{event_description}}\n\nCan you make it? Just reply here! \n\nCan't wait to celebrate with you! ✨`
        }
      }
    };

    const template = templates[eventData.type][eventData.invitationType];

    if (!template) return undefined;

    const replacePlaceholders = (text: string, data: Record<string, string>) => {
      return text.replace(/\{\{(.*?)\}\}g/, (match, key) => {
        return data[key.trim()] || match;
      });
    }

    const populatedContent = replacePlaceholders(template.content, {
      guest_name: "[Guest Name]", // This will be replaced with actual guest name when sending
      event_name: eventData.name,
      event_date: eventData.date ? new Date(eventData.date).toLocaleDateString() : '[Date]',
      event_time: eventData.time || '[Time]',
      event_venue: eventData.venue || '[Venue]',
      event_description: eventData.description || '[Event Description]'
    });

    return {
      ...template,
      content: populatedContent
    };
  };

  const isButtonDisabled = !eventData.name || !eventData.date || selectedGuests.length === 0;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Calendar className="h-8 w-8 text-primary animate-celebration" />
        <div>
          <h1 className="text-3xl font-bold">Create New Event</h1>
          <p className="text-muted-foreground">Plan your next memorable gathering</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Event Details */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PartyPopper className="h-5 w-5" />
                Event Details
              </CardTitle>
              <CardDescription>Basic information about your event</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="event-name">Event Name *</Label>
                <Input
                  id="event-name"
                  value={eventData.name}
                  onChange={(e) => setEventData({...eventData, name: e.target.value})}
                  placeholder="e.g., Birthday Party, Team Meeting, Wedding"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="event-date">Date *</Label>
                  <Input
                    id="event-date"
                    type="date"
                    value={eventData.date}
                    onChange={(e) => setEventData({...eventData, date: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="event-time">Time</Label>
                  <Input
                    id="event-time"
                    type="time"
                    value={eventData.time}
                    onChange={(e) => setEventData({...eventData, time: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="venue">Venue</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="venue"
                    value={eventData.venue}
                    onChange={(e) => setEventData({...eventData, venue: e.target.value})}
                    placeholder="Event location"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={eventData.description}
                  onChange={(e) => setEventData({...eventData, description: e.target.value})}
                  placeholder="Tell your guests what this event is about..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Event Type</Label>
                  <Select 
                    value={eventData.type} 
                    onValueChange={(value: 'formal' | 'informal') => setEventData({...eventData, type: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="formal">Formal</SelectItem>
                      <SelectItem value="informal">Informal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Invitation Method</Label>
                  <Select 
                    value={eventData.invitationType} 
                    onValueChange={(value: 'email' | 'whatsapp') => setEventData({...eventData, invitationType: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          Email
                        </div>
                      </SelectItem>
                      <SelectItem value="whatsapp">
                        <div className="flex items-center gap-2">
                          <MessageSquare className="h-4 w-4" />
                          WhatsApp
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Invitation Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Invitation Preview</CardTitle>
              <CardDescription>
                Preview of the {eventData.type} {eventData.invitationType} invitation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/50 p-4 rounded-lg">
                <pre className="whitespace-pre-wrap text-sm font-mono">
                  {getInvitationPreview()?.content}
                </pre>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Guest Selection */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Select Guests ({selectedGuests.length} selected)
              </CardTitle>
              <CardDescription>Choose who to invite to your event</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {guests.length === 0 ? (
                <div className="text-center py-6">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No guests in your list yet.</p>
                  <Button 
                    variant="outline" 
                    onClick={() => setCurrentView('guests')}
                    className="mt-2"
                  >
                    Add Guests First
                  </Button>
                </div>
              ) : (
                <>
                  {/* Filter Controls */}
                  <div className="flex gap-2 items-center">
                    <Select value={filterCategory} onValueChange={setFilterCategory}>
                      <SelectTrigger className="flex-1">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Filter by category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map(category => (
                          <SelectItem key={category} value={category}>{category}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSelectAllFiltered}
                    >
                      {filteredGuests.every(g => selectedGuests.includes(g.id)) ? 'Deselect' : 'Select'} All
                    </Button>
                  </div>

                  {/* Guest List */}
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {filteredGuests.map(guest => (
                      <div key={guest.id} className="flex items-center space-x-3 p-2 rounded border">
                        <Checkbox
                          id={guest.id}
                          checked={selectedGuests.includes(guest.id)}
                          onCheckedChange={() => handleGuestToggle(guest.id)}
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{guest.name}</span>
                            <Badge variant="secondary" className="text-xs">
                              {guest.category}
                            </Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {guest.email || guest.phone_number}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Selected Guests Summary */}
          {selectedGuests.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Selected Guests Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(getSelectedGuestsByCategory()).map(([category, guests]) => (
                    <div key={category} className="flex items-center justify-between">
                      <span className="font-medium">{category}</span>
                      <Badge variant="secondary">{guests.length}</Badge>
                    </div>
                  ))}
                  <div className="border-t pt-2 flex items-center justify-between font-semibold">
                    <span>Total Guests</span>
                    <Badge variant="default">{selectedGuests.length}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Create Button */}
          <Button 
            onClick={handleCreateEvent}
            variant="celebration"
            size="lg"
            className="w-full"
            disabled={isButtonDisabled}
          >
            <Plus className="h-5 w-5 mr-2" />
            Create Event & Send Invitations
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CreateEvent;
