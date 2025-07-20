
"use client";

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Clapperboard, Download, Share2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { generateVideoFromScript, type GenerateVideoFromScriptInput } from '@/ai/flows/generate-video-from-script';
import type { Creation } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';
import { GradientCard } from './gradient-card';
import { AnimatePresence, motion } from 'framer-motion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog';

const formSchema = z.object({
  script: z.string().min(10, 'Script must be at least 10 characters long.'),
  duration: z.coerce.number().min(5).max(8),
});

type FormData = z.infer<typeof formSchema>;

export default function VideoGenerator() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [currentScript, setCurrentScript] = useState<string>('');
  const [isAutoSaveEnabled, setIsAutoSaveEnabled] = useState(true);
  const [showQuotaDialog, setShowQuotaDialog] = useState(false);
  const [pendingCreation, setPendingCreation] = useState<Creation | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      script: '',
      duration: 5,
    },
  });

  const deleteOldestAndSaveNew = () => {
    if (!pendingCreation) return;

    try {
      const existingCreations = localStorage.getItem('wondrAiCreations');
      const creations: Creation[] = existingCreations ? JSON.parse(existingCreations) : [];
      if (creations.length > 0) {
        creations.pop(); // Remove the oldest creation
      }
      creations.unshift(pendingCreation); // Add the new one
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


  const saveCreation = (videoDataUri: string, script: string, duration: number) => {
    if (!videoDataUri || !script) return;

    const newCreation: Creation = {
      id: uuidv4(),
      type: 'video' as const,
      dataUrl: videoDataUri,
      prompt: script,
      duration,
      timestamp: new Date().toISOString(),
    };

    try {
      const existingCreations = localStorage.getItem('wondrAiCreations');
      const creations: Creation[] = existingCreations ? JSON.parse(existingCreations) : [];
      creations.unshift(newCreation);
      localStorage.setItem('wondrAiCreations', JSON.stringify(creations));
      window.dispatchEvent(new Event('creations-updated'));
      toast({
          title: 'Saved!',
          description: 'Video automatically saved to My Creations.',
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
    setGeneratedVideo(null);
    setCurrentScript(data.script);

    const input: GenerateVideoFromScriptInput = {
      script: data.script,
      duration: data.duration,
    };

    try {
      const result = await generateVideoFromScript(input);
      if (result.videoDataUri) {
        setGeneratedVideo(result.videoDataUri);
        if (isAutoSaveEnabled) {
          saveCreation(result.videoDataUri, data.script, data.duration);
        }
      } else {
        throw new Error('Video generation failed to produce a video.');
      }
    } catch (error) {
      console.error('Video generation error:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate video. This can happen due to high demand. Please try again later.',
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  const handleDownload = () => {
    if (!generatedVideo) return;
    const link = document.createElement('a');
    link.href = generatedVideo;
    link.download = `wondr-ai-video-${Date.now()}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleShare = async () => {
    if (!generatedVideo) return;
    try {
      const response = await fetch(generatedVideo);
      const blob = await response.blob();
      const file = new File([blob], `wondr-ai-video.mp4`, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'AI Generated Video',
          text: `Video generated with Wondr Ai. Script: ${currentScript}`,
        });
      } else {
         toast({
          variant: 'destructive',
          title: 'Not Supported',
          description: 'Your browser does not support sharing files.',
        });
      }
    } catch (error) {
      console.error('Share error:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not share the video.',
      });
    }
  };
  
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
                <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="script"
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
                        <FormLabel>Duration (seconds)</FormLabel>
                        <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={String(field.value)}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a duration" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="5">5s</SelectItem>
                            <SelectItem value="6">6s</SelectItem>
                            <SelectItem value="7">7s</SelectItem>
                            <SelectItem value="8">8s</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={isGenerating} className="w-full bg-primary hover:bg-primary/90">
                    <Sparkles className="mr-2 h-4 w-4" />
                    {isGenerating ? 'Generating Video...' : 'Generate Video'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </GradientCard>
        
        <AnimatePresence>
          {isGenerating && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <GradientCard>
                <Card className="bg-card/80 backdrop-blur-sm">
                  <CardHeader>
                      <CardTitle className="font-headline text-center">Generating your motion picture...</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center justify-center space-y-4">
                      <div className="w-full max-w-md">
                          <Skeleton className="w-full aspect-video rounded-lg" />
                      </div>
                      <p className="text-muted-foreground text-center">This may take up to a minute. Please be patient.</p>
                  </CardContent>
                </Card>
              </GradientCard>
            </motion.div>
          )}

          {generatedVideo && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <GradientCard>
                <Card className="bg-card/80 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="font-headline text-center">Result</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <video
                      src={generatedVideo}
                      controls
                      autoPlay
                      loop
                      muted
                      className="rounded-lg shadow-lg shadow-black/30 w-full"
                    />
                  </CardContent>
                  <CardFooter className="flex justify-center gap-4">
                    <Button variant="outline" onClick={handleDownload}><Download className="mr-2" /> Download</Button>
                    <Button variant="outline" onClick={handleShare}><Share2 className="mr-2" /> Share</Button>
                  </CardFooter>
                </Card>
              </GradientCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
