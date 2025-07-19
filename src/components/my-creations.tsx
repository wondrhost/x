
"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Trash2, Download, Image as ImageIcon, Video as VideoIcon, Copy, Check } from 'lucide-react';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";

export default function MyCreations() {
  const { toast } = useToast();
  const [creations, setCreations] = useState<Creation[]>([]);
  const [selectedCreation, setSelectedCreation] = useState<Creation | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
    setIsDialogOpen(false);
    setSelectedCreation(null);
    toast({
      title: 'Deleted',
      description: 'The creation has been removed.',
    });
  };

  const handleDownload = (creation: Creation) => {
    if (!creation) return;
    const link = document.createElement('a');
    link.href = creation.dataUrl;
    const extension = creation.type === 'image' ? 'png' : 'png'; // Video is png placeholder
    link.download = `wondr-ai-${creation.type}-${creation.id}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyPrompt = (prompt: string, id: string) => {
    if (!prompt) return;
    navigator.clipboard.writeText(prompt);
    setCopiedId(id);
    toast({
      title: 'Prompt Copied!',
      description: 'The prompt has been copied to your clipboard.',
    });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreationClick = (creation: Creation) => {
    setSelectedCreation(creation);
    setIsDialogOpen(true);
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-headline font-bold text-center">My Creations</h2>
      {creations.length === 0 ? (
        <div className="text-center text-muted-foreground py-10">
          <p>You haven't generated anything yet.</p>
          <p>Go to the Image or Video tab to start creating!</p>
        </div>
      ) : (
        <>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {creations.map((creation) => (
            <GradientCard key={creation.id} className="cursor-pointer" onClick={() => handleCreationClick(creation)}>
                <Card className="bg-card/80 backdrop-blur-sm h-full flex flex-col group overflow-hidden">
                    <CardContent className="p-0">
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
                </Card>
            </GradientCard>
          ))}
        </div>

        {selectedCreation && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Creation Details</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="relative aspect-square">
                         <Image
                            src={selectedCreation.dataUrl}
                            alt={selectedCreation.prompt}
                            layout="fill"
                            objectFit="contain"
                            className="rounded-md"
                            unoptimized
                        />
                    </div>
                    <div className="flex flex-col space-y-4">
                        <div>
                            <h3 className="font-semibold mb-2">Prompt</h3>
                            <div className="relative rounded-md border p-3 bg-muted/50 max-h-48 overflow-y-auto">
                                <p className="text-sm text-muted-foreground">{selectedCreation.prompt}</p>
                            </div>
                        </div>

                         <Button variant="outline" onClick={() => handleCopyPrompt(selectedCreation.prompt, selectedCreation.id)}>
                            {copiedId === selectedCreation.id ? <Check className="mr-2 h-4 w-4 text-green-500"/> : <Copy className="mr-2 h-4 w-4"/>}
                            {copiedId === selectedCreation.id ? 'Copied!' : 'Copy Prompt'}
                        </Button>

                         <Button variant="outline" onClick={() => handleDownload(selectedCreation)}>
                            <Download className="mr-2 h-4 w-4"/> Download
                        </Button>
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive"><Trash2 className="mr-2 h-4 w-4"/> Delete</Button>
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
                              <AlertDialogAction onClick={() => handleDelete(selectedCreation.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Yes, delete it</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>

                    </div>
                </div>
            </DialogContent>
            </Dialog>
        )}
        </>
      )}
    </div>
  );
}
