
'use client';

import React, { useState, useEffect } from 'react';
import {
  Palette,
  Info,
  ChevronRight,
  MessageSquare,
  Link as LinkIcon,
  Save,
  DatabaseZap,
  Trash2,
  RefreshCw,
  HelpCircle,
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from './ui/button';
import Link from 'next/link';
import { Card, CardContent } from './ui/card';
import { GradientCard } from './gradient-card';
import { Switch } from './ui/switch';
import { useToast } from '@/hooks/use-toast';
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
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose, DialogFooter } from '@/components/ui/dialog';
import { useUnlockedStatus } from '@/hooks/use-unlocked-status';
import { Input } from './ui/input';
import { Label } from './ui/label';

const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
  </svg>
);

const TelegramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="m22 2-7 20-4-9-9-4Z"></path>
    <path d="M22 2 11 13"></path>
  </svg>
);

const YouTubeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10C2.5 4.64 4.86 2 8.5 2h7c3.64 0 6 2.64 6 5v10c0 2.36-2.36 5-6 5h-7c-3.64 0-6-2.64-6-5Z"></path>
    <path d="m10 15 5-3-5-3z"></path>
  </svg>
);

const SettingRow = ({
  icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-center justify-between p-4">
    <div className="flex items-center gap-4">
      {React.createElement(icon, { className: 'h-5 w-5 text-primary' })}
      <span className="font-medium">{title}</span>
    </div>
    {children}
  </div>
);

const LinkRow = ({
  icon,
  title,
  href,
  iconColor,
}: {
  icon: React.ElementType;
  title: string;
  href: string;
  iconColor?: string;
}) => (
  <Link href={href} target="_blank" rel="noopener noreferrer" className="block">
    <div className="flex items-center justify-between p-4 hover:bg-muted/50 rounded-lg">
      <div className="flex items-center gap-4">
        {React.createElement(icon, { className: `h-5 w-5 ${iconColor}` })}
        <span className="font-medium">{title}</span>
      </div>
      <ChevronRight className="h-5 w-5 text-muted-foreground" />
    </div>
  </Link>
);


const RestorePurchaseDialog = () => {
  const { toast } = useToast();
  const [transactionId, setTransactionId] = useState('');
  const { verifyPurchase, claimedTransactionId } = useUnlockedStatus('videoGenerator');
  const [isClaimed, setIsClaimed] = useState(false);
  
  useEffect(() => {
    if(claimedTransactionId) {
        setIsClaimed(true);
    }
  }, [claimedTransactionId]);

  const handleVerify = () => {
    if (isClaimed) return;
    if (!transactionId.trim()) {
        toast({ variant: 'destructive', title: 'Error', description: 'Please enter a valid Transaction ID.'});
        return;
    }
    const success = verifyPurchase(transactionId);
    if (success) {
      toast({
        title: 'Purchase Verified!',
        description: 'Video generation has been unlocked.',
      });
      setTransactionId('');
      setIsClaimed(true);
    } else {
      toast({
        variant: 'destructive',
        title: 'Verification Failed',
        description: 'The transaction ID could not be verified. Please check and try again.',
      });
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">Restore</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Restore Purchase</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <p className="text-sm text-muted-foreground">
                Enter the Transaction ID / UPI Transaction ID from your payment to restore access to paid features.
            </p>
            <div className="grid gap-2">
                <Label htmlFor="transaction-id">Transaction ID</Label>
                <Input 
                    id="transaction-id" 
                    value={isClaimed ? claimedTransactionId || 'Purchase Claimed' : transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="Enter your Transaction ID"
                    disabled={isClaimed}
                />
            </div>
        </div>
        <DialogFooter>
            <DialogClose asChild>
                <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <Button onClick={handleVerify} disabled={isClaimed}>{isClaimed ? 'Already Claimed' : 'Verify Purchase'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};


export default function SettingsPage() {
  const { toast } = useToast();
  const [isAutoSaveEnabled, setIsAutoSaveEnabled] = useState(true);

  useEffect(() => {
    try {
      const savedState = localStorage.getItem('wondrAiAutoSave');
      if (savedState !== null) {
        setIsAutoSaveEnabled(JSON.parse(savedState));
      }
    } catch(e) {
      console.error("Could not read auto-save settings from localStorage", e);
    }
  }, []);

  const handleAutoSaveChange = (checked: boolean) => {
    setIsAutoSaveEnabled(checked);
    localStorage.setItem('wondrAiAutoSave', JSON.stringify(checked));
    toast({
        title: `Auto-save ${checked ? 'Enabled' : 'Disabled'}`,
    });
  };

  const handleClearData = () => {
    try {
      localStorage.removeItem('wondrAiCreations');
      localStorage.removeItem('wondrAiUnlockedFeatures');
      localStorage.removeItem('wondrAiConversations');
      localStorage.removeItem('wondrAiChatTermsAccepted');
      window.dispatchEvent(new Event('creations-updated'));
      toast({
        title: 'Application Data Cleared',
        description: 'All your creations and chat history have been deleted.',
      });
      // A full page reload might be good to reset all component states
      window.location.reload();
    } catch (error) {
      console.error('Failed to clear data:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not clear application data. Please try again.',
      });
    }
  };


  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-headline font-bold text-center">Settings</h2>
      
      <GradientCard>
        <Card className="bg-card/80 backdrop-blur-sm p-0">
          <CardContent className="p-0">
            <Accordion type="single" collapsible defaultValue="general" className="w-full">
              <AccordionItem value="general">
                <AccordionTrigger className="px-4">
                  <div className="flex items-center gap-2">
                    <Palette />
                    <span className="font-headline text-lg">General</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-0 pb-0">
                  <div className="divide-y divide-border">
                    <SettingRow icon={Save} title="Auto-save Creations">
                      <Switch checked={isAutoSaveEnabled} onCheckedChange={handleAutoSaveChange}/>
                    </SettingRow>
                    <div className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-4">
                          <RefreshCw className="h-5 w-5 text-primary" />
                          <span className="font-medium">Restore Purchases</span>
                      </div>
                      <RestorePurchaseDialog />
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
               <AccordionItem value="data-management">
                <AccordionTrigger className="px-4">
                  <div className="flex items-center gap-2">
                    <DatabaseZap />
                    <span className="font-headline text-lg">Data Management</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pt-2 pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Clear All App Data</p>
                      <p className="text-sm text-muted-foreground">Reset the app and delete all data.</p>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm">
                          <Trash2 className="mr-2 h-4 w-4" /> Clear
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will delete all creations, chats, and settings, and will restart the app. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleClearData}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Yes, delete everything
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="connect">
                <AccordionTrigger className="px-4">
                  <div className="flex items-center gap-2">
                    <LinkIcon />
                    <span className="font-headline text-lg">Connect</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-2 pb-2">
                  <div className="space-y-1">
                    <LinkRow
                      icon={InstagramIcon}
                      title="Instagram"
                      href="https://Instagram.com/wondrkart67"
                      iconColor="text-pink-500"
                    />
                    <LinkRow
                      icon={TelegramIcon}
                      title="Telegram"
                      href="https://t.me/wondrkart09"
                      iconColor="text-sky-500"
                    />
                    <LinkRow
                      icon={YouTubeIcon}
                      title="YouTube"
                      href="https://youtube.com/@wondrkart"
                      iconColor="text-red-500"
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="about" className="border-b-0">
                <AccordionTrigger className="px-4">
                  <div className="flex items-center gap-2">
                    <Info />
                    <span className="font-headline text-lg">About & Support</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-2 pb-2">
                  <div className="space-y-1">
                     <LinkRow
                      icon={MessageSquare}
                      title="Feedback & Feature Request"
                      href="https://wa.me/917209133179"
                      iconColor="text-green-500"
                    />
                    <Link href="#" className="block">
                       <div className="flex items-center justify-between p-4 hover:bg-muted/50 rounded-lg">
                          <div className="flex items-center gap-4">
                            <Info className="h-5 w-5 text-blue-500" />
                            <span className="font-medium">App Version</span>
                          </div>
                          <span className="text-muted-foreground">2.0.0</span>
                        </div>
                    </Link>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>
      </GradientCard>
    </div>
  );
}
