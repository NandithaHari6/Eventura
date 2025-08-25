import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/enhanced-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Guest } from '@/types';
import { 
  Users, 
  Plus, 
  Upload, 
  Search, 
  Filter,
  Edit,
  Trash2,
  Mail,
  Phone,
  User,
  Check
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const API_URL = import.meta.env.VITE_API_URL;

interface GuestManagementProps {
  guests: Guest[];
  fetchGuests: () => void;
  selectedGuests: string[];
  setSelectedGuests: React.Dispatch<React.SetStateAction<string[]>>;
}

const GuestManagement: React.FC<GuestManagementProps> = ({ guests, fetchGuests, selectedGuests, setSelectedGuests }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const { toast } = useToast();

  const [newGuest, setNewGuest] = useState({
    name: '',
    email: '',
    phone_number: '',
    category: 'Friend' as Guest['category'],
    notes: ''
  });

  const categories: Guest['category'][] = ['VIP', 'Family', 'Colleague', 'Friend', 'Manager', 'Client', 'Other'];

  const handleAddGuest = async () => {
    if (!newGuest.name || (!newGuest.email && !newGuest.phone_number)) {
      toast({
        title: "Missing Information",
        description: "Please provide name and either email or phone number.",
        variant: "destructive"
      });
      return;
    }

    const token = localStorage.getItem('eventura_token');
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/guests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newGuest)
      });

      if (response.ok) {
        fetchGuests();
        setNewGuest({ name: '', email: '', phone_number: '', category: 'Friend', notes: '' });
        setIsAddModalOpen(false);
        toast({
          title: "Guest Added! 🎉",
          description: `${newGuest.name} has been added to your guest list.`,
        });
      } else {
        throw new Error('Failed to add guest');
      }
    } catch (error) {
      console.error('Failed to add guest:', error);
      toast({
        title: "Failed to Add Guest",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleUpdateGuest = async () => {
    if (!editingGuest) return;

    if (!newGuest.name || (!newGuest.email && !newGuest.phone_number)) {
      toast({
        title: "Missing Information",
        description: "Please provide name and either email or phone number.",
        variant: "destructive"
      });
      return;
    }

    const token = localStorage.getItem('eventura_token');
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/guests/${editingGuest.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newGuest)
      });

      if (response.ok) {
        fetchGuests();
        setEditingGuest(null);
        setNewGuest({ name: '', email: '', phone_number: '', category: 'Friend', notes: '' });
        toast({
          title: "Guest Updated! ✨",
          description: "Guest information has been successfully updated.",
        });
      } else {
        throw new Error('Failed to update guest');
      }
    }
    catch (error) {
      console.error('Failed to update guest:', error);
      toast({
        title: "Failed to Update Guest",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleDeleteGuest = async (guestId: string) => {
    const token = localStorage.getItem('eventura_token');
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/guests/${guestId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        fetchGuests();
        toast({
          title: "Guest Removed",
          description: "Guest has been removed from your list.",
        });
      } else {
        throw new Error('Failed to delete guest');
      }
    } catch (error) {
      console.error('Failed to delete guest:', error);
      toast({
        title: "Failed to Delete Guest",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleEditGuest = (guest: Guest) => {
    setEditingGuest(guest);
    setNewGuest({
      name: guest.name,
      email: guest.email || '',
      phone_number: guest.phone_number || '',
      category: guest.category,
      notes: guest.notes || ''
    });
  };

  const handleToggleGuestSelection = (guestId: string) => {
    setSelectedGuests(prev => 
      prev.includes(guestId) 
        ? prev.filter(id => id !== guestId)
        : [...prev, guestId]
    );
  };

  const handleCSVUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        
        const newGuests: Omit<Guest, 'id' | 'createdAt'>[] = [];
        
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim());
          const nameIndex = headers.findIndex(h => h.includes('name'));
          const emailIndex = headers.findIndex(h => h.includes('email'));
          const phoneIndex = headers.findIndex(h => h.includes('phone'));
          const categoryIndex = headers.findIndex(h => h.includes('category'));
          
          if (nameIndex !== -1 && values[nameIndex]) {
            const guest: Omit<Guest, 'id' | 'createdAt'> = {
              name: values[nameIndex],
              email: emailIndex !== -1 ? values[emailIndex] : undefined,
              phone_number: phoneIndex !== -1 ? values[phoneIndex] : undefined,
              category: (categoryIndex !== -1 && categories.includes(values[categoryIndex] as Guest['category'])) 
                ? values[categoryIndex] as Guest['category'] 
                : 'Other',
            };
            
            if (guest.email || guest.phone_number) {
              newGuests.push(guest);
            }
          }
        }
        
        // Add guests via API
        const token = localStorage.getItem('eventura_token');
        if (!token) return;

        Promise.all(newGuests.map(guest => fetch(`${API_URL}/guests`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(guest)
        }))).then(() => {
          fetchGuests();
          toast({
            title: "CSV Imported! 📊",
            description: `Successfully imported ${newGuests.length} guests.`,
          });
        }).catch(err => {
          console.error('CSV import error:', err);
          toast({
            title: "Import Failed",
            description: "There was an error processing the CSV file.",
            variant: "destructive"
          });
        });

      } catch (error) {
        toast({
          title: "Import Failed",
          description: "There was an error processing the CSV file.",
          variant: "destructive"
        });
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const filteredGuests = guests.filter(guest => {
    const matchesSearch = guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guest.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guest.phone_number?.includes(searchTerm);
    const matchesCategory = filterCategory === 'all' || guest.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryColor = (category: Guest['category']) => {
    const colors = {
      'VIP': 'bg-gradient-primary text-white',
      'Family': 'bg-success text-success-foreground',
      'Colleague': 'bg-primary text-primary-foreground',
      'Friend': 'bg-accent text-accent-foreground',
      'Manager': 'bg-warning text-warning-foreground',
      'Client': 'bg-secondary text-secondary-foreground',
      'Other': 'bg-muted text-muted-foreground'
    };
    return colors[category] || colors.Other;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Users className="h-8 w-8 text-primary animate-celebration" />
        <div>
          <h1 className="text-3xl font-bold">Guest Management</h1>
          <p className="text-muted-foreground">Organize and manage your event contacts</p>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div className="flex flex-col md:flex-row gap-4 flex-1">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search guests..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Filter */}
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-48">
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
        </div>

        <div className="flex gap-2">
          {/* CSV Upload */}
          <div>
            <input
              type="file"
              accept=".csv"
              onChange={handleCSVUpload}
              className="hidden"
              id="csv-upload"
            />
            <Button
              variant="outline"
              onClick={() => document.getElementById('csv-upload')?.click()}
            >
              <Upload className="h-4 w-4 mr-2" />
              Import CSV
            </Button>
          </div>

          {/* Add Guest */}
          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
              <Button variant="celebration">
                <Plus className="h-4 w-4 mr-2" />
                Add Guest
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Guest</DialogTitle>
                <DialogDescription>
                  Add a new guest to your contact list
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    value={newGuest.name}
                    onChange={(e) => setNewGuest({...newGuest, name: e.target.value})}
                    placeholder="Enter guest name"
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newGuest.email}
                    onChange={(e) => setNewGuest({...newGuest, email: e.target.value})}
                    placeholder="Enter email address"
                  />
                </div>

                <div>
                  <Label htmlFor="phone_number">Phone</Label>
                  <Input
                    id="phone_number"
                    value={newGuest.phone_number}
                    onChange={(e) => setNewGuest({...newGuest, phone_number: e.target.value})}
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select 
                    value={newGuest.category} 
                    onValueChange={(value: Guest['category']) => setNewGuest({...newGuest, category: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    value={newGuest.notes}
                    onChange={(e) => setNewGuest({...newGuest, notes: e.target.value})}
                    placeholder="Any additional notes..."
                    rows={3}
                  />
                </div>

                <div className="flex gap-2">
                  <Button onClick={handleAddGuest} variant="celebration" className="flex-1">
                    Add Guest
                  </Button>
                  <Button 
                    onClick={() => setIsAddModalOpen(false)} 
                    variant="outline"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Edit Guest Dialog */}
      <Dialog open={!!editingGuest} onOpenChange={() => setEditingGuest(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Guest</DialogTitle>
            <DialogDescription>
              Update guest information
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Name *</Label>
              <Input
                id="edit-name"
                value={newGuest.name}
                onChange={(e) => setNewGuest({...newGuest, name: e.target.value})}
                placeholder="Enter guest name"
              />
            </div>

            <div>
              <Label htmlFor="edit-email">Email</Label>
              <Input
                id="edit-email"
                type="email"
                value={newGuest.email}
                onChange={(e) => setNewGuest({...newGuest, email: e.target.value})}
                placeholder="Enter email address"
              />
            </div>

            <div>
              <Label htmlFor="edit-phone_number">Phone</Label>
              <Input
                id="edit-phone_number"
                value={newGuest.phone_number}
                onChange={(e) => setNewGuest({...newGuest, phone_number: e.target.value})}
                placeholder="Enter phone number"
              />
            </div>

            <div>
              <Label htmlFor="edit-category">Category</Label>
              <Select 
                value={newGuest.category} 
                onValueChange={(value: Guest['category']) => setNewGuest({...newGuest, category: value})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="edit-notes">Notes (Optional)</Label>
              <Textarea
                id="edit-notes"
                value={newGuest.notes}
                onChange={(e) => setNewGuest({...newGuest, notes: e.target.value})}
                placeholder="Any additional notes..."
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleUpdateGuest} variant="celebration" className="flex-1">
                Update Guest
              </Button>
              <Button 
                onClick={() => setEditingGuest(null)} 
                variant="outline"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Guest List */}
      <div className="grid gap-4">
        {filteredGuests.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Guests Found</h3>
              <p className="text-muted-foreground mb-4">
                {guests.length === 0 
                  ? "Start building your guest list by adding contacts or importing a CSV file."
                  : "No guests match your current search and filter criteria."
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredGuests.map((guest) => (
            <Card key={guest.id} className="hover-lift">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full gradient-primary flex items-center justify-center">
                      <User className="h-6 w-6 text-white" />
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold">{guest.name}</h3>
                        <Badge className={getCategoryColor(guest.category)}>
                          {guest.category}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        {guest.email && (
                          <div className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {guest.email}
                          </div>
                        )}
                        {guest.phone_number && (
                          <div className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {guest.phone_number}
                          </div>
                        )}
                      </div>
                      
                      {guest.notes && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {guest.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant={selectedGuests.includes(guest.id) ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleToggleGuestSelection(guest.id)}
                    >
                      <Check className="h-4 w-4 mr-2" />
                      {selectedGuests.includes(guest.id) ? "Selected" : "Select"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEditGuest(guest)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteGuest(guest.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Stats */}
      {guests.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Guest Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-primary">{guests.length}</p>
                <p className="text-sm text-muted-foreground">Total Guests</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-accent">{guests.filter(g => g.email).length}</p>
                <p className="text-sm text-muted-foreground">Email Contacts</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-success">{guests.filter(g => g.phone_number).length}</p>
                <p className="text-sm text-muted-foreground">Phone Contacts</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-warning">{new Set(guests.map(g => g.category)).size}</p>
                <p className="text-sm text-muted-foreground">Categories</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default GuestManagement;
