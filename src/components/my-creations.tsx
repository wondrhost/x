
"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trash2, Download, Image as ImageIcon, Video as VideoIcon, Copy, Check, Eye, LogIn, Sparkles } from 'lucide-react';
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
import { useAuth } from '@/contexts/auth-context';
import { getCreations, getPublicCreations, deleteCreation } from '@/lib/firebase';
import { Skeleton } from './ui/skeleton';

const CreationCard = ({ creation, onDelete, isPublic }: { creation: Creation, onDelete: (id: string, storagePath: string) => void, isPublic: boolean }) => {
    const { toast } = useToast();
    const [isPromptVisible, setIsPromptVisible] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const handleDownload = async () => {
        try {
            const response = await fetch(creation.imageUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            const extension = creation.type === 'image' ? 'png' : 'png'; // Video is png placeholder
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
                description: "Could not download the image. Please try again."
            })
        }
    };

    const handleCopyPrompt = () => {
        if (!creation.prompt) return;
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
                            src={creation.imageUrl}
                            alt={creation.prompt || 'AI generated creation'}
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
                        {!isPublic && (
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
                                        This action cannot be undone. This will permanently delete this creation from cloud storage.
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => onDelete(creation.id, creation.storagePath)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Yes, delete it</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        )}
                       
                    </div>
                </CardFooter>
            </Card>
        </GradientCard>
    );
};

const CreationsGrid = ({ creations, onDelete, isPublic, isLoading, emptyState }: { creations: Creation[], onDelete: (id: string, storagePath: string) => void, isPublic: boolean, isLoading: boolean, emptyState: React.ReactNode }) => {
    if (isLoading) {
        return <CreationsSkeleton />;
    }

    if (creations.length === 0) {
        return <>{emptyState}</>;
    }

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {creations.map((creation) => (
                <CreationCard key={creation.id} creation={creation} onDelete={onDelete} isPublic={isPublic} />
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
  const [privateCreations, setPrivateCreations] = useState<Creation[]>([]);
  const [publicCreations, setPublicCreations] = useState<Creation[]>([]);
  const { user, loading: authLoading } = useAuth();
  const [loadingPrivate, setLoadingPrivate] = useState(true);
  const [loadingPublic, setLoadingPublic] = useState(true);

  useEffect(() => {
    setLoadingPrivate(true);
    let privateUnsubscribe: () => void;
    if (user) {
        privateUnsubscribe = getCreations(user.uid, (fetchedCreations) => {
            setPrivateCreations(fetchedCreations);
            setLoadingPrivate(false);
        });
    } else {
        setPrivateCreations([]);
        setLoadingPrivate(false);
    }

    return () => {
        if(privateUnsubscribe) privateUnsubscribe();
    }
  }, [user]);

  useEffect(() => {
    setLoadingPublic(true);
    const publicUnsubscribe = getPublicCreations((fetchedCreations) => {
        setPublicCreations(fetchedCreations);
        setLoadingPublic(false);
    });
    
    return () => publicUnsubscribe();
  }, [])

  const handleDelete = async (id: string, storagePath: string) => {
    try {
        await deleteCreation(id, storagePath);
        toast({
          title: 'Deleted',
          description: 'The creation has been removed from the cloud.',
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
  
  const isLoading = authLoading;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-headline font-bold text-center">
        Creations Gallery
      </h2>

      <Tabs defaultValue="public" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="public">Public Gallery</TabsTrigger>
            <TabsTrigger value="private">Private Gallery</TabsTrigger>
        </TabsList>
        <TabsContent value="public" className="mt-4">
             <CreationsGrid 
                creations={publicCreations}
                onDelete={handleDelete}
                isPublic={true}
                isLoading={loadingPublic}
                emptyState={(
                    <div className="text-center text-muted-foreground py-10">
                        <Sparkles className="mx-auto h-12 w-12 text-muted-foreground/50"/>
                        <p className="mt-4 font-bold">The Public Gallery is Empty</p>
                        <p>Creations from the community will appear here once they are made.</p>
                    </div>
                )}
            />
        </TabsContent>
        <TabsContent value="private" className="mt-4">
            {isLoading ? (
                 <CreationsSkeleton />
            ) : user ? (
                <CreationsGrid 
                    creations={privateCreations}
                    onDelete={handleDelete}
                    isPublic={false}
                    isLoading={loadingPrivate}
                    emptyState={(
                        <div className="text-center text-muted-foreground py-10">
                            <Sparkles className="mx-auto h-12 w-12 text-muted-foreground/50"/>
                            <p className="mt-4 font-bold">You haven't generated anything yet.</p>
                            <p>Go to the Image or Video tab to start creating!</p>
                        </div>
                    )}
                />
            ) : (
                <div className="text-center text-muted-foreground py-10 flex flex-col items-center gap-4">
                    <LogIn className="mx-auto h-12 w-12 text-muted-foreground/50"/>
                    <p className="font-bold text-lg">Login to View Your Private Gallery</p>
                    <p>Your personal creations will be stored safely here.</p>
                    <Button onClick={() => window.location.hash = '#settings'}>Go to Login</Button>
                </div>
            )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
