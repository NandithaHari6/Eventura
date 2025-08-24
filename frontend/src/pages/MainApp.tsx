import React, { useState } from 'react';
import Navigation from '@/components/Navigation';
import Dashboard from '@/components/Dashboard';
import GuestManagement from '@/components/GuestManagement';
import CreateEvent from '@/components/CreateEvent';
import EventList from '@/components/EventList';
import InvitationResponses from '@/components/InvitationResponses';

const MainApp = () => {
  const [currentView, setCurrentView] = useState('dashboard');

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard setCurrentView={setCurrentView} />;
      case 'guests':
        return <GuestManagement />;
      case 'create-event':
        return <CreateEvent setCurrentView={setCurrentView} />;
      case 'events':
        return <EventList setCurrentView={setCurrentView} />;
      case 'responses':
        return <InvitationResponses />;
      default:
        return <Dashboard setCurrentView={setCurrentView} />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Navigation currentView={currentView} setCurrentView={setCurrentView} />
      
      <div className="flex-1 overflow-auto">
        {renderCurrentView()}
      </div>
    </div>
  );
};

export default MainApp;