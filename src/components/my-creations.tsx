
"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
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
} from "@/components/ui/alert-dialog"

export default function MyCreations() {
  const { toast } = useToast();
  const [creations, setCreations] = useState<Creation[]>([]);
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
    toast({
      title: 'Deleted',
      description: 'The creation has been removed.',
    });
  };

  const handleDownload = (creation: Creation) => {
    const link = document.createElement('a');
    link.href = creation.dataUrl;
    const extension = creation.type === 'image' ? 'png' : 'png'; // Video is png placeholder
    link.download = `wondr-ai-${creation.type}-${creation.id}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyPrompt = (prompt: string, id: string) => {
    navigator.clipboard.writeText(prompt);
    setCopiedId(id);
    toast({
      title: 'Prompt Copied!',
      description: 'The prompt has been copied to your clipboard.',
    });
    setTimeout(() => setCopiedId(null), 2000);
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
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {creations.map((creation) => (
            <GradientCard key={creation.id}>
                <Card className="bg-card/80 backdrop-blur-sm h-full flex flex-col group">
                    <CardHeader className="p-3">
                        <div className="aspect-square relative w-full">
                        <Image
                            src={creation.dataUrl}
                            alt={creation.prompt}
                            layout="fill"
                            objectFit="cover"
                            className="rounded-md"
                            unoptimized
                        />
                         <div className="absolute top-1 right-1 bg-black/50 rounded-full p-1">
                          {creation.type === 'image' ? <ImageIcon className="h-4 w-4 text-white" /> : <VideoIcon className="h-4 w-4 text-white" />}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-3 pt-0 flex-1">
                        <div className="relative">
                            <p className="text-sm text-muted-foreground truncate group-hover:whitespace-normal group-hover:line-clamp-none" title={creation.prompt}>
                                {creation.prompt}
                            </p>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="absolute -top-1 -right-1 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => handleCopyPrompt(creation.prompt, creation.id)}
                            >
                                {copiedId === creation.id ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                            </Button>
                        </div>
                    </CardContent>
                    <CardFooter className="p-3 pt-0 flex justify-center gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleDownload(creation)}><Download className="h-4 w-4" /></Button>
                      <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-destructive/20 hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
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
                              <AlertDialogAction onClick={() => handleDelete(creation.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </CardFooter>
                </Card>
            </GradientCard>
          ))}
        </div>
      )}
    </div>
  );
}
