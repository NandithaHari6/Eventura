import React, { useState, useEffect } from 'react';
import Navigation from '@/components/Navigation';
import Dashboard from '@/components/Dashboard';
import GuestManagement from '@/components/GuestManagement';
import CreateEvent from '@/components/CreateEvent';
import EventList from '@/components/EventList';
import EventDetails from '@/components/EventDetails';
import InvitationResponses from '@/components/InvitationResponses';
import { Guest } from '@/types';

const API_URL = import.meta.env.VITE_API_URL;

const MainApp = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [guests, setGuests] = useState<Guest[]>([]);
  const [selectedGuests, setSelectedGuests] = useState<string[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const fetchGuests = async () => {
    const token = localStorage.getItem('eventura_token');
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/guests`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setGuests(data);
      }
    } catch (error) {
      console.error('Failed to fetch guests:', error);
    }
  };

  useEffect(() => {
    fetchGuests();
  }, []);

  const renderCurrentView = () => {
    if (selectedEventId) {
      return <EventDetails eventId={selectedEventId} setSelectedEventId={setSelectedEventId} />;
    }

    switch (currentView) {
      case 'dashboard':
        return <Dashboard setCurrentView={setCurrentView} />;
      case 'guests':
        return <GuestManagement guests={guests} fetchGuests={fetchGuests} selectedGuests={selectedGuests} setSelectedGuests={setSelectedGuests} />;
      case 'create-event':
        return <CreateEvent setCurrentView={setCurrentView} guests={guests} selectedGuests={selectedGuests} setSelectedGuests={setSelectedGuests} />;
      case 'events':
        return <EventList setCurrentView={setCurrentView} setSelectedEventId={setSelectedEventId} />;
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