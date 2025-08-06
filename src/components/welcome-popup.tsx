
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface WelcomePopupProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WelcomePopup({ isOpen, onClose }: WelcomePopupProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-center text-center">
            <motion.div
                className="rounded-full bg-primary/10 p-3 w-fit"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
                <div className="rounded-full bg-primary/20 p-3 w-fit">
                    <Sparkles className="h-8 w-8 text-primary" />
                </div>
            </motion.div>
            <DialogTitle className="text-2xl font-headline mt-4">Welcome to Wondr AI</DialogTitle>
            <DialogDescription className="mt-2 text-muted-foreground">
                Thank you for installing our app! We're excited to see what you create.
            </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-4">
            <Button onClick={onClose} className="w-full">
                Get Started
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
