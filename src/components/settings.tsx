"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { GradientCard } from '@/components/gradient-card';
import Link from 'next/link';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Youtube, Send, Instagram } from 'lucide-react';

const WhatsappIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
        <path d="M19.05 4.94C17.22 3.12 14.72 2 12 2C6.48 2 2 6.48 2 12c0 1.77.46 3.45 1.27 4.94L2 22l5.06-1.27c1.49.81 3.17 1.27 4.94 1.27h.01c5.52 0 10-4.48 10-10c0-2.72-1.12-5.22-2.95-7.06zm-7.05 15.27c-1.63 0-3.17-.48-4.48-1.31l-.32-.19-3.34.84.86-3.27-.2-.33c-.83-1.31-1.34-2.85-1.34-4.51c0-4.68 3.82-8.5 8.5-8.5s8.5 3.82 8.5 8.5c0 4.68-3.82 8.5-8.5 8.5zm4.07-5.33c-.27-.13-1.61-.79-1.85-.88c-.25-.09-.43-.13-.61.13c-.18.27-.7.88-.86 1.06c-.16.18-.32.2-.6.06c-.27-.13-1.15-.42-2.19-1.35c-.81-.72-1.36-1.61-1.52-1.88c-.16-.27-.02-.42.12-.55c.12-.12.27-.3.4-.45c.13-.15.18-.27.27-.45c.09-.18.05-.35-.02-.5c-.07-.13-.6-1.45-.82-1.97c-.22-.52-.45-.45-.6-.45c-.14 0-.32 0-.48.02h-.03c-.18 0-.45.07-.68.35c-.23.27-.88.85-.88 2.07c0 1.22.9 2.4 1.02 2.56c.12.18 1.77 2.71 4.29 3.78c.6.25 1.07.4 1.44.51c.6.18 1.14.16 1.56.1c.48-.07 1.61-.66 1.83-1.28c.23-.62.23-1.15.16-1.28c-.07-.13-.25-.22-.52-.35z" />
    </svg>
);


export default function Settings() {
  const { toast } = useToast();

  const handleClearCreations = () => {
    try {
      localStorage.removeItem('wondrAiCreations');
      window.dispatchEvent(new Event('creations-updated'));
      toast({
        title: 'Success!',
        description: 'All your creations have been cleared.',
      });
    } catch (error) {
      console.error('Failed to clear creations:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not clear your creations.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-headline font-bold text-center">Settings</h2>
      
      <GradientCard>
        <Card className="bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-headline text-lg">General</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex items-center justify-between">
                <Label htmlFor="notifications-switch">Enable Notifications</Label>
                <Switch id="notifications-switch" disabled />
            </div>
            <div className="flex items-center justify-between">
                <Label htmlFor="cloud-sync-switch">Cloud Sync</Label>
                <Switch id="cloud-sync-switch" checked disabled />
            </div>
          </CardContent>
        </Card>
      </GradientCard>

      <GradientCard>
        <Card className="bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-headline text-lg">Connect with the Developer</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="https://wa.me/917209133179" target="_blank" rel="noopener noreferrer">
                <WhatsappIcon className="mr-2 h-5 w-5" /> Feedback / Request a Feature
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="https://Instagram.com/wondrkart67" target="_blank" rel="noopener noreferrer">
                <Instagram className="mr-2" /> Instagram
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="https://t.me/wondrkart09" target="_blank" rel="noopener noreferrer">
                <Send className="mr-2" /> Telegram
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="https://youtube.com/@wondrkart" target="_blank" rel="noopener noreferrer">
                <Youtube className="mr-2" /> YouTube
              </Link>
            </Button>
          </CardContent>
        </Card>
      </GradientCard>

      <GradientCard>
        <Card className="bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-headline text-lg">Data Management</CardTitle>
          </CardHeader>
          <CardContent>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full">Clear All Creations</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete all your saved creations from this device.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearCreations} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Yes, delete everything
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </GradientCard>
    </div>
  );
}
