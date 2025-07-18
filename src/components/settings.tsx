"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { GradientCard } from '@/components/gradient-card';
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

export default function Settings() {
  const { toast } = useToast();

  const handleClearCreations = () => {
    try {
      localStorage.removeItem('geminiVisionCreations');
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
