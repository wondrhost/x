
"use client";

import { useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { GradientCard } from './gradient-card';
import { useRouter } from 'next/navigation';

export default function AccountPage() {
  const { user, userData, loading, signUp, signIn, signOut } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(true);
  const { toast } = useToast();
  const router = useRouter();

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isSigningIn) {
        await signIn(email, password);
        toast({ title: 'Success', description: 'Signed in successfully.' });
        router.push('/generate');
      } else {
        await signUp(email, password);
        toast({ title: 'Success', description: 'Account created! Please sign in.' });
        setIsSigningIn(true);
      }
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <div className="bg-background text-foreground min-h-screen font-body p-4 md:p-6 flex items-center justify-center">
      <GradientCard className="w-full max-w-md">
        <Card className="bg-card/80 backdrop-blur-sm">
          {user ? (
            <>
              <CardHeader>
                <CardTitle>My Account</CardTitle>
                <CardDescription>Welcome back, {user.email}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-primary/10 rounded-lg">
                    <span className="font-medium">Image Credits</span>
                    <span className="font-bold text-2xl text-primary">{userData?.credits ?? 0}</span>
                </div>
                <Button onClick={signOut} className="w-full">Sign Out</Button>
              </CardContent>
            </>
          ) : (
            <>
              <CardHeader>
                <CardTitle>{isSigningIn ? 'Sign In' : 'Create Account'}</CardTitle>
                <CardDescription>
                  {isSigningIn ? 'Enter your credentials to access your account.' : 'Create an account to start generating.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAuthAction} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                  </div>
                  <Button type="submit" className="w-full">{isSigningIn ? 'Sign In' : 'Create Account'}</Button>
                </form>
                <Button variant="link" onClick={() => setIsSigningIn(!isSigningIn)} className="w-full mt-4">
                  {isSigningIn ? 'Need an account? Sign up' : 'Already have an account? Sign in'}
                </Button>
              </CardContent>
            </>
          )}
        </Card>
      </GradientCard>
    </div>
  );
}
