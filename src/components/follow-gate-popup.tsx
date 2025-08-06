
'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import Link from 'next/link';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import * as DialogPrimitive from "@radix-ui/react-dialog";

export const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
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

export const TelegramIcon = (props: React.SVGProps<SVGSVGElement>) => (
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

export const YouTubeIcon = (props: React.SVGProps<SVGSVGElement>) => (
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


interface FollowGatePopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const socialLinks = [
  {
    name: 'Instagram',
    href: 'https://Instagram.com/wondrkart67',
    icon: InstagramIcon,
    color: 'bg-pink-500 hover:bg-pink-600',
  },
  {
    name: 'Telegram',
    href: 'https://t.me/wondrkart09',
    icon: TelegramIcon,
    color: 'bg-sky-500 hover:bg-sky-600',
  },
  {
    name: 'YouTube',
    href: 'https://youtube.com/@wondrkart',
    icon: YouTubeIcon,
    color: 'bg-red-600 hover:bg-red-700',
  },
];

export default function FollowGatePopup({ isOpen, onClose }: FollowGatePopupProps) {
  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md" hideCloseButton>
        <DialogHeader className="items-center text-center">
          <DialogTitle className="text-2xl font-headline mt-4">Follow the Developer</DialogTitle>
          <DialogDescription className="mt-2 text-muted-foreground">
            Please follow us on social media to unlock full access to the app and stay updated.
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-center gap-4 my-4">
          {socialLinks.map((social) => (
            <Link key={social.name} href={social.href} target="_blank" rel="noopener noreferrer">
              <Button size="icon" className={`${social.color} text-white`}>
                <social.icon className="h-5 w-5" />
                <span className="sr-only">{social.name}</span>
              </Button>
            </Link>
          ))}
        </div>

        <DialogFooter className="mt-4">
          <Button onClick={onClose} className="w-full">
            I've Followed, Continue to App
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Add this to dialog component if it's not there already
declare module "@radix-ui/react-dialog" {
    interface DialogContentProps {
        hideCloseButton?: boolean;
    }
}

// And update your dialog component to respect it

const OriginalDialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {hideCloseButton?: boolean}
>(({ className, children, hideCloseButton, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay
        className={cn(
        "fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
        )}
    />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg",
        className
      )}
      {...props}
    >
      {children}
      {!hideCloseButton && (
        <DialogPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
        </DialogPrimitive.Close>
      )}
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
))
OriginalDialogContent.displayName = 'OriginalDialogContent'
