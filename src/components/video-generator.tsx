
"use client";

import { useState, useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Clapperboard, Wand2, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { startVideoGeneration, checkVideoGenerationStatus } from '@/ai/flows/video-generation-flows';
import type { Creation } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';
import { GradientCard } from './gradient-card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import VideoProgressCard from './video-progress-card';

const POLLING_INTERVAL = 5000;

const formSchema = z.object({
  prompt: z.string().min(10, 'Prompt must be at least 10 characters long.'),
  duration: z.number().min(5).max(8).default(5),
});

type FormData = z.infer<typeof formSchema>;

export default function VideoGenerator() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [pendingCreation, setPendingCreation] = useState<Creation | null>(null);
  const [showQuotaDialog, setShowQuotaDialog] = useState(false);
  const [processingVideos, setProcessingVideos] = useState<Creation[]>([]);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: '',
      duration: 5,
    },
  });
  
  const duration = form.watch('duration');

  const updateAndSaveCreations = (creationsToSave: Creation[]) => {
      try {
        const existingCreations = localStorage.getItem('wondrAiCreations');
        const allCreations: Creation[] = existingCreations ? JSON.parse(existingCreations) : [];

        const updatedCreations = creationsToSave.reduce((acc, current) => {
            const index = acc.findIndex(c => c.id === current.id);
            if (index > -1) {
                acc[index] = { ...acc[index], ...current };
            } else {
                acc.unshift(current);
            }
            return acc;
        }, allCreations);
        
        localStorage.setItem('wondrAiCreations', JSON.stringify(updatedCreations));
        window.dispatchEvent(new Event('creations-updated'));

      } catch (error) {
        console.error("Failed to update creations in local storage", error);
      }
  }

  const deleteOldestAndSaveNew = () => {
    if (!pendingCreation) return;

    try {
      const existingCreations = localStorage.getItem('wondrAiCreations');
      const creations: Creation[] = existingCreations ? JSON.parse(existingCreations) : [];
      if (creations.length > 0) {
        creations.pop();
      }
      creations.unshift(pendingCreation);
      localStorage.setItem('wondrAiCreations', JSON.stringify(creations));
      
      window.dispatchEvent(new Event('creations-updated'));
      toast({
          title: 'Saved!',
          description: 'The oldest creation was removed to make space.',
      });
    } catch (error) {
       console.error('Failed to save creation after deleting oldest:', error);
       toast({
          variant: 'destructive',
          title: 'Error saving creation',
          description: 'Could not save to My Creations.',
       });
    } finally {
      setPendingCreation(null);
      setShowQuotaDialog(false);
    }
  };

  const saveCreation = (newCreation: Creation) => {
    try {
      const existingCreations = localStorage.getItem('wondrAiCreations');
      const creations: Creation[] = existingCreations ? JSON.parse(existingCreations) : [];
      creations.unshift(newCreation);
      localStorage.setItem('wondrAiCreations', JSON.stringify(creations));
      window.dispatchEvent(new Event('creations-updated'));
      toast({
        title: 'Video generation started!',
        description: 'Check "My Creations" for progress.',
      });
    } catch (error: any) {
      console.error('Failed to save creation:', error);
      if (error.name === 'QuotaExceededError') {
        setPendingCreation(newCreation);
        setShowQuotaDialog(true);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error saving creation',
          description: 'Could not save to My Creations.',
        });
      }
    }
  };

  const handleGenerate: SubmitHandler<FormData> = async (data) => {
    setIsGenerating(true);
    
    try {
      const result = await startVideoGeneration({ script: data.prompt, duration: data.duration });
      
      const newCreation: Creation = {
        id: uuidv4(),
        type: 'video',
        prompt: data.prompt,
        duration: data.duration,
        timestamp: new Date().toISOString(),
        status: 'processing',
        operationId: result.operationId,
      };

      setProcessingVideos(prev => [newCreation, ...prev]);
      saveCreation(newCreation);
      form.reset();

    } catch (error) {
      console.error('Video generation error:', error);
      toast({
        variant: 'destructive',
        title: 'Error Starting Generation',
        description: 'Failed to start video generation. This may be due to high demand. Please try again later.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (processingVideos.length === 0) return;

    const intervalId = setInterval(async () => {
      let madeChanges = false;
      const updatedVideos = [...processingVideos];

      for (let i = 0; i < updatedVideos.length; i++) {
        const video = updatedVideos[i];
        if (video.status !== 'processing' || !video.operationId) continue;

        try {
          const result = await checkVideoGenerationStatus(video.operationId);
          if (result.done) {
            madeChanges = true;
            if (result.videoDataUri) {
              updatedVideos[i] = { ...video, status: 'completed', dataUrl: result.videoDataUri };
              toast({ title: 'Video Ready!', description: `Your video "${video.prompt?.substring(0, 20)}..." is complete.` });
            } else {
              updatedVideos[i] = { ...video, status: 'failed' };
              toast({ variant: 'destructive', title: 'Video Failed', description: `Generation failed: ${result.error}` });
            }
          }
        } catch (error) {
          console.error(`Failed to check status for op ${video.operationId}`, error);
          updatedVideos[i] = { ...video, status: 'failed' };
          madeChanges = true;
        }
      }
      
      if(madeChanges) {
        const stillProcessing = updatedVideos.filter(v => v.status === 'processing');
        setProcessingVideos(stillProcessing);
        updateAndSaveCreations(updatedVideos.filter(v => v.status !== 'processing'));
      }

    }, POLLING_INTERVAL);

    return () => clearInterval(intervalId);
  }, [processingVideos, toast]);
  
  return (
    <>
       <AlertDialog open={showQuotaDialog} onOpenChange={setShowQuotaDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Storage Full</AlertDialogTitle>
            <AlertDialogDescription>
              Your browser storage is full. To save this new creation, the oldest one will be deleted. Do you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingCreation(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={deleteOldestAndSaveNew}>Yes, delete it</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="space-y-8">
        <GradientCard>
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Clapperboard className="text-primary" />
                Video Generation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="prompt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Script</FormLabel>
                        <FormControl>
                          <Textarea placeholder="e.g., A majestic dragon soaring over a mystical forest at dawn." {...field} rows={4}/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Duration: {duration} seconds</FormLabel>
                        <FormControl>
                           <Slider
                                min={5}
                                max={8}
                                step={1}
                                value={[field.value]}
                                onValueChange={(vals) => field.onChange(vals[0])}
                            />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <Button type="submit" disabled={isGenerating} className="w-full bg-primary hover:bg-primary/90">
                    {isGenerating ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin"/> : <Wand2 className="mr-2 h-4 w-4" />}
                    {isGenerating ? 'Starting Generation...' : 'Generate Video'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </GradientCard>

        {processingVideos.length > 0 && (
           <div className="space-y-4">
                <h3 className="text-xl font-bold text-center font-headline">Currently Generating</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {processingVideos.map(video => (
                        <VideoProgressCard key={video.id} creation={video} />
                    ))}
                </div>
            </div>
        )}
      </div>
    </>
  );
}
