import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/enhanced-button';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { PartyPopper, Mail, Lock, User, Sparkles } from 'lucide-react';
import heroImage from '@/assets/hero-celebration.jpg';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });
  const { login, signup, isLoading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let success = false;
    if (isLogin) {
      success = await login(formData.email, formData.password);
    } else {
      success = await signup(formData.email, formData.password, formData.name);
    }

    if (success) {
      toast({
        title: `Welcome to EVENTURA! 🎉`,
        description: isLogin ? "You're successfully logged in!" : "Your account has been created!",
      });
      navigate('/app');
    } else {
      toast({
        title: "Authentication Failed",
        description: "Please check your credentials and try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-primary p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Hero Section */}
        <div className="hidden lg:flex flex-col items-center justify-center text-center text-white space-y-6">
          <div className="relative">
            <img 
              src={heroImage} 
              alt="EVENTURA Celebration" 
              className="rounded-2xl shadow-glow w-full max-w-lg animate-float"
            />
            <div className="absolute inset-0 bg-gradient-primary/20 rounded-2xl"></div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-3">
              <PartyPopper className="h-8 w-8 text-yellow-300 animate-celebration" />
              <h1 className="text-4xl font-bold">EVENTURA</h1>
              <Sparkles className="h-8 w-8 text-pink-300 animate-celebration" />
            </div>
            <p className="text-xl text-white/90">
              Transform Your Event Planning Experience
            </p>
            <p className="text-white/80 max-w-md">
              Seamlessly manage guest lists, send personalized invitations, and track RSVPs for unforgettable events.
            </p>
          </div>
        </div>

        {/* Auth Form */}
        <div className="w-full max-w-md mx-auto">
          <Card className="glass-effect border-border/50 shadow-celebration">
            <CardHeader className="text-center space-y-4">
              <div className="flex items-center justify-center gap-2 lg:hidden">
                <PartyPopper className="h-6 w-6 text-primary animate-celebration" />
                <CardTitle className="text-2xl font-bold">EVENTURA</CardTitle>
              </div>
              <CardTitle className="text-2xl">
                {isLogin ? 'Welcome Back!' : 'Join EVENTURA'}
              </CardTitle>
              <CardDescription>
                {isLogin 
                  ? 'Sign in to continue managing your amazing events' 
                  : 'Create your account and start planning memorable events'
                }
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {!isLogin && (
                  <div className="space-y-2">
                    <Label htmlFor="name" className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Full Name
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required={!isLogin}
                      className="transition-smooth focus:shadow-soft"
                    />
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="transition-smooth focus:shadow-soft"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password" className="flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    Password
                  </Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                    className="transition-smooth focus:shadow-soft"
                  />
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full" 
                  variant="celebration"
                  size="lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                      Processing...
                    </div>
                  ) : isLogin ? (
                    'Sign In'
                  ) : (
                    'Create Account'
                  )}
                </Button>
              </form>
              
              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-primary hover:text-primary/80 font-medium transition-smooth"
                >
                  {isLogin 
                    ? "Don't have an account? Sign up" 
                    : "Already have an account? Sign in"
                  }
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Auth;