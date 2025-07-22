
"use client";

import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Trash2, Download, Image as ImageIcon, Video as VideoIcon, Copy, Check, Eye, Sparkles, LoaderCircle, X, Info, AspectRatio } from 'lucide-react';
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
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { AnimatePresence, motion } from 'framer-motion';
import { Skeleton } from './ui/skeleton';
import { checkVideoGenerationStatus } from '@/ai/flows/video-generation-flows';
import { Badge } from './ui/badge';
import { format } from 'date-fns';
import { Progress } from './ui/progress';

const POLLING_INTERVAL = 5000; // 5 seconds
const ESTIMATED_GENERATION_TIME = 60; // 60 seconds

const GalleryView = ({ creation, isOpen, onClose, onDelete }: { creation: Creation | null, isOpen: boolean, onClose: () => void, onDelete: (id: string) => void }) => {
    const { toast } = useToast();
    if (!creation) return null;

    const handleDownload = async () => {
        if (!creation.dataUrl) return;
        try {
            const response = await fetch(creation.dataUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            const extension = creation.type === 'image' ? 'png' : 'mp4';
            link.download = `wondr-ai-${creation.type}-${creation.id}.${extension}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Download failed:", error);
            toast({ variant: "destructive", title: "Download failed" });
        }
    };

    const handleCopyPrompt = () => {
        if (!creation.prompt) return;
        navigator.clipboard.writeText(creation.prompt);
        toast({ title: 'Prompt Copied!' });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-5xl w-full h-[90vh] flex flex-col md:flex-row p-0 gap-0">
                <div className="md:w-3/4 w-full h-1/2 md:h-full bg-black flex items-center justify-center relative">
                     {creation.type === 'image' ? (
                        <Image
                            src={creation.dataUrl || ''}
                            alt={creation.prompt || 'AI generated image'}
                            layout="fill"
                            objectFit="contain"
                            unoptimized
                        />
                    ) : (
                        <video
                            src={creation.dataUrl}
                            controls
                            autoPlay
                            loop
                            className="w-full h-full object-contain"
                        />
                    )}
                </div>
                <div className="md:w-1/4 w-full h-1/2 md:h-full flex flex-col border-l bg-background">
                    <DialogHeader className="p-4 border-b">
                        <DialogTitle className="font-headline text-lg">Details</DialogTitle>
                    </DialogHeader>
                    <div className="p-4 space-y-4 overflow-y-auto flex-1">
                        <div>
                            <h3 className="font-semibold text-sm mb-1">Prompt</h3>
                            <p className="text-sm text-muted-foreground bg-muted p-2 rounded-md">{creation.prompt}</p>
                        </div>
                        {creation.style && <div><h3 className="font-semibold text-sm">Style</h3><p className="text-sm text-muted-foreground">{creation.style}</p></div>}
                        {creation.aspectRatio && <div><h3 className="font-semibold text-sm">Aspect Ratio</h3><p className="text-sm text-muted-foreground">{creation.aspectRatio}</p></div>}
                        {creation.quality && <div><h3 className="font-semibold text-sm">Quality</h3><p className="text-sm text-muted-foreground">{creation.quality}</p></div>}
                        {creation.duration && <div><h3 className="font-semibold text-sm">Duration</h3><p className="text-sm text-muted-foreground">{creation.duration}s</p></div>}
                         <div>
                            <h3 className="font-semibold text-sm">Created</h3>
                            <p className="text-sm text-muted-foreground">{format(new Date(creation.timestamp), "MMM d, yyyy 'at' h:mm a")}</p>
                        </div>
                    </div>
                     <div className="p-4 border-t mt-auto space-y-2">
                        <Button variant="outline" className="w-full" onClick={handleCopyPrompt}><Copy className="mr-2"/> Copy Prompt</Button>
                        <Button variant="outline" className="w-full" onClick={handleDownload}><Download className="mr-2"/> Download</Button>
                         <AlertDialog>
                            <AlertDialogTrigger asChild>
                                 <Button variant="destructive" className="w-full"><Trash2 className="mr-2"/> Delete</Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This will permanently delete this creation.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => onDelete(creation.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Yes, delete it</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}


const CreationCard = ({ creation, onDelete, onUpdate, onSelect }: { creation: Creation, onDelete: (id: string) => void, onUpdate: (id: string, newCreation: Partial<Creation>) => void, onSelect: (creation: Creation) => void }) => {
    const { toast } = useToast();
    const [isPromptVisible, setIsPromptVisible] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [progress, setProgress] = useState(0);

    const isProcessing = creation.status === 'processing';

    useEffect(() => {
        if (isProcessing) {
            setProgress(0);
            const interval = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 99) {
                        clearInterval(interval);
                        return 99;
                    }
                    return prev + (100 / ESTIMATED_GENERATION_TIME);
                });
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [isProcessing]);


    const handleDownload = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!creation.dataUrl) return;
        try {
            const response = await fetch(creation.dataUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            const extension = creation.type === 'image' ? 'png' : 'mp4';
            link.download = `wondr-ai-${creation.type}-${creation.id}.${extension}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Download failed:", error);
            toast({
                variant: "destructive",
                title: "Download failed",
                description: "Could not download the file. Please try again."
            })
        }
    };

    const handleCopyPrompt = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!creation.prompt) return;
        navigator.clipboard.writeText(creation.prompt);
        setCopiedId(creation.id);
        toast({
          title: 'Prompt Copied!',
          description: 'The prompt has been copied to your clipboard.',
        });
        setTimeout(() => setCopiedId(null), 2000);
    };

    if (isProcessing) {
        return (
            <GradientCard>
                <Card className="bg-card/80 backdrop-blur-sm h-full flex flex-col group overflow-hidden">
                    <CardContent className="p-0 relative">
                        <div className="aspect-square relative w-full flex flex-col items-center justify-center bg-muted/50 p-4">
                            <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
                            <p className="mt-2 text-sm text-muted-foreground">Generating...</p>
                            <div className="w-full mt-4">
                                <Progress value={progress} className="h-2" />
                                <p className="text-xs text-center mt-1 text-muted-foreground">{Math.round(progress)}%</p>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="p-2 mt-auto border-t">
                        <p className="text-xs text-muted-foreground truncate px-2">{creation.prompt}</p>
                    </CardFooter>
                </Card>
            </GradientCard>
        )
    }

    return (
        <GradientCard>
            <Card className="bg-card/80 backdrop-blur-sm h-full flex flex-col group overflow-hidden">
                <CardContent className="p-0 relative cursor-pointer" onClick={() => onSelect(creation)}>
                    <div className="aspect-square relative w-full">
                        {creation.type === 'image' ? (
                             <Image
                                src={creation.dataUrl || ''}
                                alt={creation.prompt || 'AI generated image'}
                                layout="fill"
                                objectFit="cover"
                                className="transition-transform duration-300 group-hover:scale-105"
                                unoptimized
                            />
                        ) : (
                            <video
                                src={creation.dataUrl}
                                loop
                                muted
                                playsInline
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                onMouseOver={e => e.currentTarget.play()}
                                onMouseOut={e => e.currentTarget.pause()}
                            />
                        )}
                         <div className="absolute top-1 right-1 bg-black/50 rounded-full p-1">
                          {creation.type === 'image' ? <ImageIcon className="h-4 w-4 text-white" /> : <VideoIcon className="h-4 w-4 text-white" />}
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="p-2 mt-auto border-t">
                    <div className="flex w-full justify-between items-center">
                         <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onSelect(creation)}>
                            <Eye className="h-4 w-4" />
                            <span className="sr-only">View Creation</span>
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCopyPrompt}>
                            {copiedId === creation.id ? <Check className="h-4 w-4 text-green-500"/> : <Copy className="h-4 w-4"/>}
                            <span className="sr-only">Copy Prompt</span>
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleDownload}>
                            <Download className="h-4 w-4" />
                            <span className="sr-only">Download</span>
                        </Button>
                         <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/70 hover:text-destructive hover:bg-destructive/10" onClick={(e) => e.stopPropagation()}>
                                    <Trash2 className="h-4 w-4"/>
                                    <span className="sr-only">Delete</span>
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete this creation from your browser.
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

const CreationsGrid = ({ creations, onDelete, onUpdate, onSelect }: { creations: Creation[], onDelete: (id: string) => void, onUpdate: (id: string, newCreation: Partial<Creation>) => void, onSelect: (creation: Creation) => void }) => {
    if (creations.length === 0) {
        return (
             <div className="text-center text-muted-foreground py-10">
                  <Sparkles className="mx-auto h-12 w-12 text-muted-foreground/50"/>
                  <p className="mt-4 font-bold">You haven't generated anything yet.</p>
                  <p>Go to the Image or Video tab to start creating!</p>
              </div>
        );
    }

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {creations.map((creation) => (
                <CreationCard key={creation.id} creation={creation} onDelete={onDelete} onUpdate={onUpdate} onSelect={onSelect} />
            ))}
        </div>
    );
};


const CreationsSkeleton = () => (
  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
    {Array.from({ length: 10 }).map((_, i) => (
      <GradientCard key={i}>
        <Card className="bg-card/80 backdrop-blur-sm h-full flex flex-col group overflow-hidden">
          <CardContent className="p-0 relative">
            <Skeleton className="aspect-square w-full" />
          </CardContent>
          <CardFooter className="p-2 mt-auto border-t">
             <div className="flex w-full justify-between items-center">
                <Skeleton className="h-8 w-8 rounded-md"/>
                <Skeleton className="h-8 w-8 rounded-md"/>
                <Skeleton className="h-8 w-8 rounded-md"/>
            </div>
          </CardFooter>
        </Card>
      </GradientCard>
    ))}
  </div>
);


export default function MyCreations() {
  const { toast } = useToast();
  const [creations, setCreations] = useState<Creation[]>([]);
  const [loadingCreations, setLoadingCreations] = useState(true);
  const [selectedCreation, setSelectedCreation] = useState<Creation | null>(null);

  const updateCreation = (id: string, newCreation: Partial<Creation>) => {
    try {
        const existingCreations = localStorage.getItem('wondrAiCreations');
        let creations: Creation[] = existingCreations ? JSON.parse(existingCreations) : [];
        creations = creations.map(c => c.id === id ? { ...c, ...newCreation } : c);
        localStorage.setItem('wondrAiCreations', JSON.stringify(creations));
        setCreations(creations); // Update state to re-render
    } catch (error) {
        console.error("Failed to update creation:", error);
    }
  }


  const loadCreations = useCallback(() => {
    setLoadingCreations(true);
    try {
        const storedCreations = localStorage.getItem('wondrAiCreations');
        const parsedCreations: Creation[] = storedCreations ? JSON.parse(storedCreations) : [];
        setCreations(parsedCreations);
    } catch (error) {
        console.error("Failed to load creations:", error);
        setCreations([]);
        toast({
            variant: "destructive",
            title: "Error loading creations",
            description: "Could not load your saved creations.",
        })
    } finally {
        setLoadingCreations(false);
    }
  }, [toast]);

  useEffect(() => {
    loadCreations();
    window.addEventListener('creations-updated', loadCreations);
    return () => {
      window.removeEventListener('creations-updated', loadCreations);
    };
  }, [loadCreations]);

  // Polling effect for processing videos
  useEffect(() => {
    const processingVideos = creations.filter(c => c.status === 'processing' && c.operationId);
    if (processingVideos.length === 0) return;

    const intervalId = setInterval(async () => {
        for (const video of processingVideos) {
            if (!video.operationId) continue;
            try {
                const result = await checkVideoGenerationStatus(video.operationId);
                if (result.done) {
                    if (result.videoDataUri) {
                        updateCreation(video.id, { status: 'completed', dataUrl: result.videoDataUri });
                        toast({ title: 'Video Ready!', description: `Your video "${video.prompt?.substring(0, 20)}..." is complete.` });
                    } else {
                        updateCreation(video.id, { status: 'failed' });
                        toast({ variant: 'destructive', title: 'Video Failed', description: `Generation failed: ${result.error}` });
                    }
                }
            } catch (error) {
                console.error(`Failed to check status for op ${video.operationId}`, error);
                updateCreation(video.id, { status: 'failed' });
            }
        }
    }, POLLING_INTERVAL);

    return () => clearInterval(intervalId);
  }, [creations, toast]);


  const handleDelete = (id: string) => {
    try {
        const updatedCreations = creations.filter(c => c.id !== id);
        localStorage.setItem('wondrAiCreations', JSON.stringify(updatedCreations));
        setCreations(updatedCreations);
        setSelectedCreation(null); // Close gallery if deleted from there
        toast({
          title: 'Deleted',
          description: 'The creation has been removed.',
        });
    } catch(error) {
        console.error("Error deleting creation:", error);
        toast({
            variant: "destructive",
            title: "Deletion Failed",
            description: "Could not delete creation. Please try again."
        })
    }
  };

  const handleSelectCreation = (creation: Creation) => {
    setSelectedCreation(creation);
  };

  const handleCloseGallery = () => {
    setSelectedCreation(null);
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-center">
        My Creations
      </h2>
      
      {loadingCreations ? (
        <CreationsSkeleton />
      ) : (
        <CreationsGrid creations={creations} onDelete={handleDelete} onUpdate={updateCreation} onSelect={handleSelectCreation} />
      )}

      <GalleryView 
        creation={selectedCreation}
        isOpen={!!selectedCreation}
        onClose={handleCloseGallery}
        onDelete={handleDelete}
      />
    </div>
  );
}
    

    
