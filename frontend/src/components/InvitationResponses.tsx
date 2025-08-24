import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/enhanced-button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Guest, Event } from '@/types';
import { 
  MessageSquare, 
  Calendar, 
  Users, 
  CheckCircle,
  XCircle,
  Clock,
  HelpCircle,
  TrendingUp,
  BarChart3,
  PieChart
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const InvitationResponses: React.FC = () => {
  const [events] = useLocalStorage<Event[]>('eventura_events', []);
  const [guests] = useLocalStorage<Guest[]>('eventura_guests', []);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [selectedGuest, setSelectedGuest] = useState<{ guest: Guest; response: any } | null>(null);

  const selectedEvent = events.find(event => event.id === selectedEventId);

  const getEventGuests = (event: Event) => {
    return guests.filter(guest => event.guestIds.includes(guest.id));
  };

  const getResponseStats = (event: Event) => {
    const responses = event.responses;
    return {
      attending: responses.filter(r => r.response === 'attending').length,
      notAttending: responses.filter(r => r.response === 'not-attending').length,
      maybe: responses.filter(r => r.response === 'maybe').length,
      noResponse: responses.filter(r => r.response === 'no-response').length,
      total: responses.length
    };
  };

  const getOverallStats = () => {
    const totalInvitations = events.reduce((sum, event) => sum + event.guestIds.length, 0);
    const totalResponses = events.reduce((sum, event) => 
      sum + event.responses.filter(r => r.response !== 'no-response').length, 0
    );
    const totalAttending = events.reduce((sum, event) => 
      sum + event.responses.filter(r => r.response === 'attending').length, 0
    );
    
    const responseRate = totalInvitations > 0 ? Math.round((totalResponses / totalInvitations) * 100) : 0;
    const attendanceRate = totalInvitations > 0 ? Math.round((totalAttending / totalInvitations) * 100) : 0;

    return {
      totalInvitations,
      totalResponses,
      totalAttending,
      responseRate,
      attendanceRate
    };
  };

  const getResponseIcon = (response: string) => {
    switch (response) {
      case 'attending':
        return <CheckCircle className="h-4 w-4 text-success" />;
      case 'not-attending':
        return <XCircle className="h-4 w-4 text-destructive" />;
      case 'maybe':
        return <HelpCircle className="h-4 w-4 text-warning" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getResponseColor = (response: string) => {
    switch (response) {
      case 'attending':
        return 'bg-success text-success-foreground';
      case 'not-attending':
        return 'bg-destructive text-destructive-foreground';
      case 'maybe':
        return 'bg-warning text-warning-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const formatResponseText = (response: string) => {
    return response.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const overallStats = getOverallStats();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <MessageSquare className="h-8 w-8 text-primary animate-celebration" />
        <div>
          <h1 className="text-3xl font-bold">Invitation Responses</h1>
          <p className="text-muted-foreground">Track RSVPs and manage guest responses</p>
        </div>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Invitations</p>
                <p className="text-2xl font-bold">{overallStats.totalInvitations}</p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Responses</p>
                <p className="text-2xl font-bold">{overallStats.totalResponses}</p>
                <p className="text-xs text-muted-foreground">{overallStats.responseRate}% response rate</p>
              </div>
              <MessageSquare className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Attending</p>
                <p className="text-2xl font-bold">{overallStats.totalAttending}</p>
                <p className="text-xs text-muted-foreground">{overallStats.attendanceRate}% attendance</p>
              </div>
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Events</p>
                <p className="text-2xl font-bold">{events.length}</p>
                <p className="text-xs text-muted-foreground">Total events created</p>
              </div>
              <Calendar className="h-8 w-8 text-warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Event Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Event to View Responses</CardTitle>
          <CardDescription>Choose an event to see detailed response information</CardDescription>
        </CardHeader>
        <CardContent>
          {events.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No events created yet.</p>
            </div>
          ) : (
            <Select value={selectedEventId} onValueChange={setSelectedEventId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose an event..." />
              </SelectTrigger>
              <SelectContent>
                {events.map(event => (
                  <SelectItem key={event.id} value={event.id}>
                    <div className="flex items-center justify-between w-full">
                      <span>{event.name}</span>
                      <span className="text-xs text-muted-foreground ml-2">
                        {new Date(event.date).toLocaleDateString()}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </CardContent>
      </Card>

      {/* Event Response Details */}
      {selectedEvent && (
        <div className="space-y-6">
          {/* Response Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Response Statistics for "{selectedEvent.name}"
              </CardTitle>
              <CardDescription>
                Event scheduled for {new Date(selectedEvent.date).toLocaleDateString()} at {new Date(selectedEvent.date).toLocaleTimeString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(() => {
                  const stats = getResponseStats(selectedEvent);
                  const responseRate = stats.total > 0 ? Math.round(((stats.total - stats.noResponse) / stats.total) * 100) : 0;
                  
                  return (
                    <>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div className="p-4 rounded-lg bg-success/10">
                          <CheckCircle className="h-8 w-8 text-success mx-auto mb-2" />
                          <p className="text-2xl font-bold text-success">{stats.attending}</p>
                          <p className="text-sm text-muted-foreground">Attending</p>
                        </div>
                        <div className="p-4 rounded-lg bg-warning/10">
                          <HelpCircle className="h-8 w-8 text-warning mx-auto mb-2" />
                          <p className="text-2xl font-bold text-warning">{stats.maybe}</p>
                          <p className="text-sm text-muted-foreground">Maybe</p>
                        </div>
                        <div className="p-4 rounded-lg bg-destructive/10">
                          <XCircle className="h-8 w-8 text-destructive mx-auto mb-2" />
                          <p className="text-2xl font-bold text-destructive">{stats.notAttending}</p>
                          <p className="text-sm text-muted-foreground">Not Attending</p>
                        </div>
                        <div className="p-4 rounded-lg bg-muted/50">
                          <Clock className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                          <p className="text-2xl font-bold text-muted-foreground">{stats.noResponse}</p>
                          <p className="text-sm text-muted-foreground">No Response</p>
                        </div>
                      </div>

                      {/* Response Rate Visualization */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium">Overall Response Rate</span>
                          <span className="text-muted-foreground">{responseRate}%</span>
                        </div>
                        <div className="flex h-3 rounded-full overflow-hidden bg-muted">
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
                      </div>
                    </>
                  );
                })()}
              </div>
            </CardContent>
          </Card>

          {/* Guest Responses List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Guest Responses ({getEventGuests(selectedEvent).length} guests)
              </CardTitle>
              <CardDescription>Individual response status for each invited guest</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {getEventGuests(selectedEvent).map(guest => {
                  const response = selectedEvent.responses.find(r => r.guestId === guest.id);
                  
                  return (
                    <div key={guest.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-smooth">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center">
                          <span className="text-white text-sm font-bold">
                            {guest.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                          </span>
                        </div>
                        
                        <div>
                          <h4 className="font-medium">{guest.name}</h4>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <span>{guest.email || guest.phone}</span>
                            <Badge variant="secondary" className="text-xs">
                              {guest.category}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {response?.respondedAt && (
                          <span className="text-xs text-muted-foreground">
                            {new Date(response.respondedAt).toLocaleDateString()}
                          </span>
                        )}
                        
                        <div className="flex items-center gap-2">
                          {getResponseIcon(response?.response || 'no-response')}
                          <Badge className={getResponseColor(response?.response || 'no-response')}>
                            {formatResponseText(response?.response || 'no-response')}
                          </Badge>
                        </div>

                        {response?.message && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedGuest({ guest, response })}
                              >
                                View Message
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Response from {guest.name}</DialogTitle>
                                <DialogDescription>
                                  Response received on {response.respondedAt ? new Date(response.respondedAt).toLocaleDateString() : 'Unknown date'}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div>
                                  <Label className="font-medium">Response Status:</Label>
                                  <div className="flex items-center gap-2 mt-1">
                                    {getResponseIcon(response.response)}
                                    <Badge className={getResponseColor(response.response)}>
                                      {formatResponseText(response.response)}
                                    </Badge>
                                  </div>
                                </div>
                                {response.message && (
                                  <div>
                                    <Label className="font-medium">Message:</Label>
                                    <div className="mt-1 p-3 bg-muted rounded-md">
                                      <p className="text-sm">{response.message}</p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default InvitationResponses;