import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/enhanced-button';
import { 
  PartyPopper, 
  Users, 
  Calendar, 
  CalendarCheck, 
  MessageSquare, 
  LogOut,
  Sparkles,
  Menu
} from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

interface NavigationProps {
  currentView: string;
  setCurrentView: (view: string) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, setCurrentView }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { 
      id: 'dashboard', 
      label: 'Dashboard', 
      icon: PartyPopper,
      description: 'Overview of your events'
    },
    { 
      id: 'guests', 
      label: 'Guest Lists', 
      icon: Users,
      description: 'Manage your contacts'
    },
    { 
      id: 'create-event', 
      label: 'Create Event', 
      icon: Calendar,
      description: 'Plan a new event'
    },
    { 
      id: 'events', 
      label: 'My Events', 
      icon: CalendarCheck,
      description: 'View all events'
    },
    { 
      id: 'responses', 
      label: 'Invitation Responses', 
      icon: MessageSquare,
      description: 'Track RSVPs'
    },
  ];

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border/20">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary animate-celebration" />
            <span className="font-bold text-xl">EVENTURA</span>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Welcome back, {user?.name}!
        </p>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <Button
              key={item.id}
              variant={isActive ? "celebration" : "ghost"}
              className={`w-full justify-start gap-3 h-12 ${
                isActive ? "shadow-soft" : "hover:bg-accent/50"
              }`}
              onClick={() => setCurrentView(item.id)}
            >
              <Icon className={`h-5 w-5 ${isActive ? "animate-celebration" : ""}`} />
              <div className="text-left">
                <div className="font-medium">{item.label}</div>
                <div className="text-xs text-muted-foreground">{item.description}</div>
              </div>
            </Button>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-border/20">
        <Button
          variant="outline"
          className="w-full justify-start gap-3"
          onClick={logout}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Navigation */}
      <div className="hidden lg:flex w-80 bg-card border-r border-border/20 shadow-soft">
        <NavContent />
      </div>

      {/* Mobile Navigation */}
      <div className="lg:hidden">
        <div className="flex items-center justify-between p-4 bg-card border-b border-border/20">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary animate-celebration" />
            <span className="font-bold text-xl">EVENTURA</span>
          </div>
          
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-0">
              <NavContent />
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </>
  );
};

export default Navigation;