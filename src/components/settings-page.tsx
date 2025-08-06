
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
  User,
  LogOut,
  KeyRound,
  LoaderCircle,
  Mail,
  Diamond,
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
import { useAuth } from '@/hooks/use-auth';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useCredits } from '@/hooks/use-credits';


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


const AccountSettings = () => {
    const { user, updateUserProfile, sendPasswordReset } = useAuth();
    const { toast } = useToast();
    const [displayName, setDisplayName] = useState(user?.displayName || '');
    const [isSaving, setIsSaving] = useState(false);
    
    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !displayName.trim()) return;

        setIsSaving(true);
        try {
            await updateUserProfile({ displayName });
            toast({ title: "Success", description: "Your profile has been updated." });
        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: "Error", description: "Failed to update profile." });
        } finally {
            setIsSaving(false);
        }
    }

    const handlePasswordReset = async () => {
        if (!user?.email) return;
        try {
            await sendPasswordReset();
            toast({ title: "Password Reset Email Sent", description: `An email has been sent to ${user.email} with instructions.` });
        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: "Error", description: "Failed to send password reset email." });
        }
    }
    
    const handleContactSupportForDeletion = () => {
        if (!user?.email) return;
        const subject = encodeURIComponent(`Account Deletion Request - ${user.email}`);
        const body = encodeURIComponent(`Hello,\n\nPlease delete my account associated with the email address: ${user.email}.\n\nThank you.`);
        window.location.href = `mailto:wondrai@gmail.com?subject=${subject}&body=${body}`;
    }

    if (!user) return null;

    return (
        <div className="px-4 pt-2 pb-4 space-y-6">
            <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="displayName">Name</Label>
                    <Input id="displayName" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" value={user.email || ''} disabled />
                </div>
                <Button type="submit" disabled={isSaving || displayName === user.displayName}>
                    {isSaving && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                </Button>
            </form>

             <Card className="p-4 bg-muted/50">
                 <div className="flex items-center justify-between">
                    <div>
                        <p className="font-medium">Password</p>
                        <p className="text-sm text-muted-foreground">Reset your account password.</p>
                    </div>
                     <Button variant="outline" onClick={handlePasswordReset}>
                        <KeyRound className="mr-2 h-4 w-4" /> Reset
                    </Button>
                </div>
            </Card>

            <Card className="p-4 border-destructive/50 bg-destructive/5">
                 <div className="flex items-center justify-between">
                    <div>
                        <p className="font-medium text-destructive">Delete Account</p>
                        <p className="text-sm text-destructive/80">Request account deletion via email.</p>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Request Account Deletion</AlertDialogTitle>
                          <AlertDialogDescription>
                            To delete your account, you will be redirected to your email client to send a deletion request to our support team at <strong className="text-foreground">wondrai@gmail.com</strong>.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleContactSupportForDeletion}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            <Mail className="mr-2 h-4 w-4" /> Continue to Email
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                </div>
            </Card>
        </div>
    );
}

interface SettingsPageProps {
  onNavigate: (tabId: 'buy-credits') => void;
}

export default function SettingsPage({ onNavigate }: SettingsPageProps) {
  const { toast } = useToast();
  const [isAutoSaveEnabled, setIsAutoSaveEnabled] = useState(true);
  const { credits } = useCredits();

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
      // Keep auth & credit related items, but clear the rest
      localStorage.removeItem('wondrAiCreations');
      localStorage.removeItem('wondrAiUnlockedFeatures');
      localStorage.removeItem('wondrAiConversations');
      localStorage.removeItem('wondrAiChatTermsAccepted');
      window.dispatchEvent(new Event('creations-updated'));
      toast({
        title: 'Application Data Cleared',
        description: 'All your creations and chat history have been deleted.',
      });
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
            <Accordion type="single" collapsible defaultValue="account" className="w-full">
              <AccordionItem value="account">
                <AccordionTrigger className="px-4">
                  <div className="flex items-center gap-2">
                    <User />
                    <span className="font-headline text-lg">My Account</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <AccountSettings />
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="credits">
                <AccordionTrigger className="px-4">
                  <div className="flex items-center gap-2">
                    <Diamond />
                    <span className="font-headline text-lg">Credits</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pt-2 pb-4">
                   <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Your Balance</p>
                      <p className="text-sm text-muted-foreground">{credits} credits available</p>
                    </div>
                    <Button onClick={() => onNavigate('buy-credits')}>Buy Credits</Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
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
                      <p className="font-medium">Clear App Data (Keep Account)</p>
                      <p className="text-sm text-muted-foreground">Reset app and delete local data.</p>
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
                            This will delete all creations and chat history from your local browser storage. Your account and credits will not be affected.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleClearData}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Yes, delete local data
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
