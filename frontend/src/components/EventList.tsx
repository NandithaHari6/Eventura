import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/enhanced-button';
import { Badge } from '@/components/ui/badge';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Guest, Event } from '@/types';
import { 
  Calendar, 
  MapPin, 
  Users, 
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  Plus,
  Eye,
  Edit,
  Trash2,
  Mail,
  MessageSquare
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface EventListProps {
  setCurrentView: (view: string) => void;
}

const EventList: React.FC<EventListProps> = ({ setCurrentView }) => {
  const [events, setEvents] = useLocalStorage<Event[]>('eventura_events', []);
  const [guests] = useLocalStorage<Guest[]>('eventura_guests', []);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const getEventGuests = (event: Event) => {
    return guests.filter(guest => event.guestIds.includes(guest.id));
  };

  const getResponseStats = (event: Event) => {
    const responses = event.responses;
    const stats = {
      attending: responses.filter(r => r.response === 'attending').length,
      notAttending: responses.filter(r => r.response === 'not-attending').length,
      maybe: responses.filter(r => r.response === 'maybe').length,
      noResponse: responses.filter(r => r.response === 'no-response').length,
      total: responses.length
    };
    
    const responseRate = stats.total > 0 
      ? Math.round(((stats.total - stats.noResponse) / stats.total) * 100)
      : 0;
      
    return { ...stats, responseRate };
  };

  const getStatusIcon = (status: Event['status']) => {
    switch (status) {
      case 'planning':
        return <AlertCircle className="h-4 w-4 text-warning" />;
      case 'invitations-sent':
        return <Clock className="h-4 w-4 text-primary" />;
      case 'confirmed':
        return <CheckCircle className="h-4 w-4 text-success" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-muted-foreground" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-destructive" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: Event['status']) => {
    switch (status) {
      case 'planning':
        return 'bg-warning text-warning-foreground';
      case 'invitations-sent':
        return 'bg-primary text-primary-foreground';
      case 'confirmed':
        return 'bg-success text-success-foreground';
      case 'completed':
        return 'bg-muted text-muted-foreground';
      case 'cancelled':
        return 'bg-destructive text-destructive-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const deleteEvent = (eventId: string) => {
    setEvents(events.filter(event => event.id !== eventId));
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Calendar className="h-8 w-8 text-primary animate-celebration" />
          <div>
            <h1 className="text-3xl font-bold">My Events</h1>
            <p className="text-muted-foreground">Manage and track all your events</p>
          </div>
        </div>
        
        <Button 
          variant="celebration"
          onClick={() => setCurrentView('create-event')}
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Event
        </Button>
      </div>

      {/* Events List */}
      {events.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Events Yet</h3>
            <p className="text-muted-foreground mb-4">
              Start planning your first event and manage all your gatherings in one place.
            </p>
            <Button 
              variant="celebration"
              onClick={() => setCurrentView('create-event')}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Event
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {events.map((event) => {
            const eventGuests = getEventGuests(event);
            const stats = getResponseStats(event);
            
            return (
              <Card key={event.id} className="hover-lift">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 rounded-lg gradient-primary flex items-center justify-center">
                        <Calendar className="h-6 w-6 text-white" />
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-semibold">{event.name}</h3>
                          <Badge className={getStatusColor(event.status)}>
                            {event.status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </Badge>
                          <Badge variant="outline" className="flex items-center gap-1">
                            {event.invitationType === 'email' ? (
                              <Mail className="h-3 w-3" />
                            ) : (
                              <MessageSquare className="h-3 w-3" />
                            )}
                            {event.invitationType}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-6 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {formatDate(event.date)} at {formatTime(event.date)}
                          </div>
                          {event.venue && (
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {event.venue}
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {eventGuests.length} guests
                          </div>
                        </div>
                        
                        {event.description && (
                          <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
                            {event.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setSelectedEvent(event)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              <Calendar className="h-5 w-5" />
                              {event.name}
                            </DialogTitle>
                            <DialogDescription>
                              Event details and guest information
                            </DialogDescription>
                          </DialogHeader>
                          
                          {selectedEvent && (
                            <div className="space-y-6">
                              {/* Event Info */}
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <h4 className="font-semibold mb-2">Event Details</h4>
                                  <div className="space-y-2 text-sm">
                                    <div className="flex items-center gap-2">
                                      <Clock className="h-4 w-4 text-muted-foreground" />
                                      {formatDate(selectedEvent.date)} at {formatTime(selectedEvent.date)}
                                    </div>
                                    {selectedEvent.venue && (
                                      <div className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                        {selectedEvent.venue}
                                      </div>
                                    )}
                                    <div className="flex items-center gap-2">
                                      <Badge className={getStatusColor(selectedEvent.status)}>
                                        {selectedEvent.status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                      </Badge>
                                    </div>
                                  </div>
                                </div>
                                
                                <div>
                                  <h4 className="font-semibold mb-2">Response Summary</h4>
                                  <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                      <span className="text-success">Attending:</span>
                                      <span>{stats.attending}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-warning">Maybe:</span>
                                      <span>{stats.maybe}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-destructive">Not Attending:</span>
                                      <span>{stats.notAttending}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-muted-foreground">No Response:</span>
                                      <span>{stats.noResponse}</span>
                                    </div>
                                    <div className="border-t pt-2 flex justify-between font-semibold">
                                      <span>Response Rate:</span>
                                      <span>{stats.responseRate}%</span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {selectedEvent.description && (
                                <div>
                                  <h4 className="font-semibold mb-2">Description</h4>
                                  <p className="text-sm text-muted-foreground">
                                    {selectedEvent.description}
                                  </p>
                                </div>
                              )}

                              {/* Guest List */}
                              <div>
                                <h4 className="font-semibold mb-3">Invited Guests ({eventGuests.length})</h4>
                                <div className="space-y-2 max-h-64 overflow-y-auto">
                                  {eventGuests.map(guest => {
                                    const response = selectedEvent.responses.find(r => r.guestId === guest.id);
                                    return (
                                      <div key={guest.id} className="flex items-center justify-between p-2 border rounded">
                                        <div className="flex items-center gap-3">
                                          <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center">
                                            <span className="text-white text-xs font-bold">
                                              {guest.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                                            </span>
                                          </div>
                                          <div>
                                            <p className="font-medium text-sm">{guest.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                              {guest.email || guest.phone}
                                            </p>
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <Badge variant="secondary" className="text-xs">
                                            {guest.category}
                                          </Badge>
                                          <Badge 
                                            className={`text-xs ${
                                              response?.response === 'attending' ? 'bg-success text-success-foreground' :
                                              response?.response === 'not-attending' ? 'bg-destructive text-destructive-foreground' :
                                              response?.response === 'maybe' ? 'bg-warning text-warning-foreground' :
                                              'bg-muted text-muted-foreground'
                                            }`}
                                          >
                                            {response?.response?.replace('-', ' ') || 'no response'}
                                          </Badge>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteEvent(event.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>

                  {/* Response Stats Bar */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">Response Status</span>
                      <span className="text-muted-foreground">{stats.responseRate}% responded</span>
                    </div>
                    
                    <div className="flex h-2 rounded-full overflow-hidden bg-muted">
                      <div 
                        className="bg-success" 
                        style={{ width: `${(stats.attending / stats.total) * 100}%` }}
                      />
                      <div 
                        className="bg-warning" 
                        style={{ width: `${(stats.maybe / stats.total) * 100}%` }}
                      />
                      <div 
                        className="bg-destructive" 
                        style={{ width: `${(stats.notAttending / stats.total) * 100}%` }}
                      />
                    </div>
                    
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-success" />
                        Attending ({stats.attending})
                      </span>
                      <span className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-warning" />
                        Maybe ({stats.maybe})
                      </span>
                      <span className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-destructive" />
                        Not Attending ({stats.notAttending})
                      </span>
                      <span className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-muted-foreground" />
                        No Response ({stats.noResponse})
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default EventList;