"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GradientCard } from '@/components/gradient-card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Instagram, Send,Youtube, MessageSquare } from 'lucide-react';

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

export default function SettingsPage() {
    return (
        <div className="space-y-8">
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
        </div>
    );
}
