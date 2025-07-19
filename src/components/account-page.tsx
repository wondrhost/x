
"use client";

import { useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Instagram, MessageSquare } from 'lucide-react';
import { GradientCard } from './gradient-card';
import { useRouter } from 'next/navigation';
import Link from 'next/link';


const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
    </svg>
);

const TelegramIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="m22 2-7 20-4-9-9-4Z"></path><path d="M22 2 11 13"></path>
    </svg>
);

const YouTubeIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10C2.5 4.64 4.86 2 8.5 2h7c3.64 0 6 2.64 6 5v10c0 2.36-2.36 5-6 5h-7c-3.64 0-6-2.64-6-5Z"></path>
      <path d="m10 15 5-3-5-3z"></path>
    </svg>
);


export default function AccountPage() {
  const { user, userData, loading, signUp, signIn, signOut, updatePassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(true);
  const { toast } = useToast();
  const router = useRouter();

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isSigningIn) {
        await signIn(email, password);
        toast({ title: 'Success', description: 'Signed in successfully.' });
        router.replace('/#image'); 
      } else {
        await signUp(email, password);
        toast({ title: 'Success', description: 'Account created! Please sign in.' });
        setIsSigningIn(true);
      }
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      toast({ variant: 'destructive', title: 'Error', description: 'New password must be at least 6 characters long.' });
      return;
    }
    if (!currentPassword) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please enter your current password.' });
      return;
    }
    try {
      await updatePassword(currentPassword, newPassword);
      toast({ title: 'Success', description: 'Password updated successfully.' });
      setCurrentPassword('');
      setNewPassword('');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-full"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <div className="space-y-8">
        {user ? (
          <>
            <GradientCard>
              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>My Account</CardTitle>
                  <CardDescription>Welcome back, {user.email}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-primary/10 rounded-lg">
                      <span className="font-medium">Credits</span>
                      <span className="font-bold text-2xl text-primary">{userData?.credits ?? 0}</span>
                  </div>
                </CardContent>
              </Card>
            </GradientCard>
            <GradientCard>
              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Change Password</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="current-password">Current Password</Label>
                      <Input id="current-password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="new-password">New Password</Label>
                      <Input id="new-password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                    </div>
                    <Button type="submit" className="w-full">Update Password</Button>
                  </form>
                </CardContent>
              </Card>
            </GradientCard>
            <GradientCard>
                <Card className="bg-card/80 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="font-headline">Connect with the Developer</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Button asChild variant="outline" className="w-full justify-start gap-4">
                            <Link href="https://Instagram.com/wondrkart67" target="_blank" rel="noopener noreferrer">
                                <InstagramIcon className="h-5 w-5 text-pink-500" />
                                <span>Instagram</span>
                            </Link>
                        </Button>
                         <Button asChild variant="outline" className="w-full justify-start gap-4">
                            <Link href="https://t.me/wondrkart09" target="_blank" rel="noopener noreferrer">
                                <TelegramIcon className="h-5 w-5 text-sky-500" />
                                <span>Telegram</span>
                            </Link>
                        </Button>
                         <Button asChild variant="outline" className="w-full justify-start gap-4">
                            <Link href="https://youtube.com/@wondrkart" target="_blank" rel="noopener noreferrer">
                                <YouTubeIcon className="h-5 w-5 text-red-500" />
                                <span>YouTube</span>
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </GradientCard>
            <GradientCard>
                <Card className="bg-card/80 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="font-headline">Feedback & Support</CardTitle>
                    </CardHeader>
                     <CardContent className="space-y-4">
                        <Button asChild variant="outline" className="w-full justify-start gap-4">
                            <Link href="https://wa.me/917209133179" target="_blank" rel="noopener noreferrer">
                                <MessageSquare className="h-5 w-5 text-green-500" />
                                <span>Give feedback / Request a feature</span>
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </GradientCard>
            <Button onClick={signOut} variant="outline" className="w-full">Sign Out</Button>
          </>
        ) : (
          <GradientCard>
            <Card className="bg-card/80 backdrop-blur-sm">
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
            </Card>
          </GradientCard>
        )}
      </div>
  );
}
