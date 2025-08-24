import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/enhanced-button';
import { 
  Calendar, 
  Users, 
  MessageSquare, 
  TrendingUp,
  PartyPopper,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import dashboardImage from '@/assets/dashboard-card.jpg';
import guestImage from '@/assets/guest-management.jpg';
import invitationImage from '@/assets/invitation-tracking.jpg';

interface DashboardProps {
  setCurrentView: (view: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ setCurrentView }) => {
  // Mock data for demonstration
  const stats = [
    {
      title: "Total Events",
      value: "12",
      change: "+3 this month",
      icon: Calendar,
      color: "text-primary"
    },
    {
      title: "Total Guests",
      value: "248",
      change: "+45 this week",
      icon: Users,
      color: "text-accent"
    },
    {
      title: "RSVPs Received",
      value: "186",
      change: "75% response rate",
      icon: MessageSquare,
      color: "text-success"
    },
    {
      title: "Events This Month",
      value: "4",
      change: "2 upcoming",
      icon: TrendingUp,
      color: "text-warning"
    }
  ];

  const recentEvents = [
    {
      id: 1,
      name: "Annual Company Gala",
      date: "Dec 15, 2024",
      status: "confirmed",
      guests: 45,
      responses: 38
    },
    {
      id: 2,
      name: "Birthday Celebration",
      date: "Dec 20, 2024",
      status: "pending",
      guests: 25,
      responses: 18
    },
    {
      id: 3,
      name: "Team Building Event",
      date: "Jan 5, 2025",
      status: "planning",
      guests: 32,
      responses: 5
    }
  ];

  const quickActions = [
    {
      title: "Create New Event",
      description: "Start planning your next memorable event",
      image: dashboardImage,
      action: () => setCurrentView('create-event'),
      buttonText: "Create Event",
      gradient: "gradient-primary"
    },
    {
      title: "Manage Guest Lists",
      description: "Add, organize, and manage your contacts",
      image: guestImage,
      action: () => setCurrentView('guests'),
      buttonText: "Manage Guests",
      gradient: "gradient-accent"
    },
    {
      title: "Track Responses",
      description: "View RSVPs and invitation responses",
      image: invitationImage,
      action: () => setCurrentView('responses'),
      buttonText: "View Responses",
      gradient: "gradient-secondary"
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-4 w-4 text-success" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-warning" />;
      case 'planning':
        return <AlertCircle className="h-4 w-4 text-accent" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <PartyPopper className="h-8 w-8 text-primary animate-celebration" />
        <div>
          <h1 className="text-3xl font-bold">Event Dashboard</h1>
          <p className="text-muted-foreground">Manage and track all your events in one place</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="hover-lift transition-smooth">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                    <p className="text-3xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
                  </div>
                  <Icon className={`h-8 w-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl font-semibold mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quickActions.map((action, index) => (
            <Card key={index} className="hover-lift overflow-hidden">
              <div className="relative h-48">
                <img 
                  src={action.image} 
                  alt={action.title}
                  className="w-full h-full object-cover"
                />
                <div className={`absolute inset-0 ${action.gradient} opacity-80`}></div>
                <div className="absolute inset-0 flex items-end p-6">
                  <div className="text-white">
                    <h3 className="text-xl font-bold mb-2">{action.title}</h3>
                    <p className="text-white/90 text-sm">{action.description}</p>
                  </div>
                </div>
              </div>
              <CardContent className="p-6">
                <Button 
                  onClick={action.action}
                  variant="celebration"
                  className="w-full"
                >
                  {action.buttonText}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Events */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold">Recent Events</h2>
          <Button 
            variant="outline" 
            onClick={() => setCurrentView('events')}
          >
            View All Events
          </Button>
        </div>
        
        <div className="grid gap-4">
          {recentEvents.map((event) => (
            <Card key={event.id} className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full gradient-primary flex items-center justify-center">
                      <Calendar className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{event.name}</h3>
                      <p className="text-sm text-muted-foreground">{event.date}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <p className="text-sm font-medium">{event.guests}</p>
                      <p className="text-xs text-muted-foreground">Invited</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium">{event.responses}</p>
                      <p className="text-xs text-muted-foreground">Responses</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(event.status)}
                      <span className="text-sm capitalize">{event.status}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;