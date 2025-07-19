
"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Trash2, Download, Image as ImageIcon, Video as VideoIcon, Copy, Check, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Creation } from '@/lib/types';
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
} from "@/components/ui/alert-dialog";
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const CreationCard = ({ creation, onDelete }: { creation: Creation, onDelete: (id: string) => void }) => {
    const { toast } = useToast();
    const [isPromptVisible, setIsPromptVisible] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = creation.dataUrl;
        const extension = creation.type === 'image' ? 'png' : 'png'; // Video is png placeholder
        link.download = `wondr-ai-${creation.type}-${creation.id}.${extension}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleCopyPrompt = () => {
        navigator.clipboard.writeText(creation.prompt);
        setCopiedId(creation.id);
        toast({
          title: 'Prompt Copied!',
          description: 'The prompt has been copied to your clipboard.',
        });
        setTimeout(() => setCopiedId(null), 2000);
    };

    return (
        <GradientCard>
            <Card className="bg-card/80 backdrop-blur-sm h-full flex flex-col group overflow-hidden">
                <CardContent className="p-0 relative">
                    <div className="aspect-square relative w-full">
                        <Image
                            src={creation.dataUrl}
                            alt={creation.prompt}
                            layout="fill"
                            objectFit="cover"
                            className="transition-transform duration-300 group-hover:scale-105"
                            unoptimized
                        />
                         <div className="absolute top-1 right-1 bg-black/50 rounded-full p-1">
                          {creation.type === 'image' ? <ImageIcon className="h-4 w-4 text-white" /> : <VideoIcon className="h-4 w-4 text-white" />}
                        </div>
                    </div>
                </CardContent>
                <AnimatePresence>
                    {isPromptVisible && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="p-3 text-sm text-muted-foreground border-t"
                        >
                            <p className="whitespace-pre-wrap">{creation.prompt}</p>
                        </motion.div>
                    )}
                </AnimatePresence>
                <CardFooter className="p-2 mt-auto border-t">
                    <div className="flex w-full justify-between items-center">
                         <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsPromptVisible(!isPromptVisible)}>
                            <Eye className="h-4 w-4" />
                            <span className="sr-only">See Prompt</span>
                        </Button>
                        {isPromptVisible && (
                             <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCopyPrompt}>
                                {copiedId === creation.id ? <Check className="h-4 w-4 text-green-500"/> : <Copy className="h-4 w-4"/>}
                                <span className="sr-only">Copy Prompt</span>
                            </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleDownload}>
                            <Download className="h-4 w-4" />
                            <span className="sr-only">Download</span>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                             <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/70 hover:text-destructive hover:bg-destructive/10">
                                <Trash2 className="h-4 w-4"/>
                                <span className="sr-only">Delete</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete this creation.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => onDelete(creation.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Yes, delete it</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </CardFooter>
            </Card>
        </GradientCard>
    );
};

export default function MyCreations() {
  const { toast } = useToast();
  const [creations, setCreations] = useState<Creation[]>([]);

  useEffect(() => {
    const loadCreations = () => {
        try {
          const storedCreations: Creation[] = JSON.parse(localStorage.getItem('wondrAiCreations') || '[]');
          setCreations(storedCreations);
        } catch (error) {
          console.error('Failed to load creations from local storage:', error);
          toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not load your creations.',
          });
        }
    };
    
    loadCreations();

    window.addEventListener('creations-updated', loadCreations);

    return () => {
        window.removeEventListener('creations-updated', loadCreations);
    };
  }, [toast]);

  const handleDelete = (id: string) => {
    const updatedCreations = creations.filter(c => c.id !== id);
    setCreations(updatedCreations);
    localStorage.setItem('wondrAiCreations', JSON.stringify(updatedCreations));
    toast({
      title: 'Deleted',
      description: 'The creation has been removed.',
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-headline font-bold text-center">My Creations</h2>
      {creations.length === 0 ? (
        <div className="text-center text-muted-foreground py-10">
          <p>You haven't generated anything yet.</p>
          <p>Go to the Image or Video tab to start creating!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {creations.map((creation) => (
            <CreationCard key={creation.id} creation={creation} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
