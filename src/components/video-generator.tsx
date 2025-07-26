
"use client";

import { useState, useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Clapperboard, Wand2, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { startVideoGeneration } from '@/ai/flows/video-generation-flows';
import type { Creation } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';
import { GradientCard } from './gradient-card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const formSchema = z.object({
  script: z.string().min(10, 'Script must be at least 10 characters long.'),
  duration: z.number().min(5).max(8),
});

type FormData = z.infer<typeof formSchema>;

export default function VideoGenerator() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [showQuotaDialog, setShowQuotaDialog] = useState(false);
  const [lastGenerationTime, setLastGenerationTime] = useState<number | null>(null);

  useEffect(() => {
    try {
      const lastGenTime = localStorage.getItem('wondrAiLastVideoGenTime');
      if (lastGenTime) {
        setLastGenerationTime(Number(lastGenTime));
      }
    } catch (error) {
        console.error("Could not read from local storage", error);
    }
  }, []);

  const hasDailyQuotaBeenUsed = () => {
    if (!lastGenerationTime) return false;
    const now = new Date().getTime();
    const twentyFourHours = 24 * 60 * 60 * 1000;
    return now - lastGenerationTime < twentyFourHours;
  };
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      script: '',
      duration: 5,
    },
  });

  const saveCreation = (operationId: string, script: string, duration: number) => {
    const newCreation: Creation = {
      id: uuidv4(),
      type: 'video' as const,
      prompt: script,
      duration: duration,
      timestamp: new Date().toISOString(),
      status: 'processing',
      operationId: operationId,
    };

    try {
      const existingCreations = localStorage.getItem('wondrAiCreations');
      const creations: Creation[] = existingCreations ? JSON.parse(existingCreations) : [];
      creations.unshift(newCreation);
      localStorage.setItem('wondrAiCreations', JSON.stringify(creations));
      window.dispatchEvent(new Event('creations-updated'));
    } catch (error) {
       console.error('Failed to save creation:', error);
       toast({
          variant: 'destructive',
          title: 'Error saving creation',
          description: 'Could not save to My Creations.',
       });
    }
  };


  const handleGenerate: SubmitHandler<FormData> = async (data) => {
    if (hasDailyQuotaBeenUsed()) {
        setShowQuotaDialog(true);
        return;
    }

    setIsGenerating(true);
    
    try {
      const result = await startVideoGeneration({ script: data.script, duration: data.duration });
      if (result.operationId) {
        saveCreation(result.operationId, data.script, data.duration);
        
        const now = new Date().getTime();
        localStorage.setItem('wondrAiLastVideoGenTime', now.toString());
        setLastGenerationTime(now);

        toast({
          title: 'Video Generation Started!',
          description: 'Your video is being created. You can check the progress in My Creations.',
        });
        form.reset();
      } else {
        throw new Error('Failed to start video generation.');
      }
    } catch (error: any) {
      console.error('Video generation error:', error);
      
      const errorMessage = error.message || '';
      if (errorMessage.toLowerCase().includes('quota')) {
        setShowQuotaDialog(true);
      } else {
         toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to start video generation. This can be due to high demand. Please try again later.',
        });
      }
    } finally {
      setIsGenerating(false);
    }
  };
  
  return (
     <>
        <AlertDialog open={showQuotaDialog} onOpenChange={setShowQuotaDialog}>
            <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Daily Limit Reached</AlertDialogTitle>
                <AlertDialogDescription>
                You have already generated one video today, or the service is at its daily capacity. Please come back tomorrow to generate another one.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogAction onClick={() => setShowQuotaDialog(false)}>OK</AlertDialogAction>
            </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>

        <div className="space-y-8">
            <GradientCard>
                <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2">
                    <Clapperboard className="text-primary" />
                    Video Generation (Beta)
                    </CardTitle>
                    <CardDescription className="flex items-start gap-2 pt-2">
                        <Info className="h-4 w-4 mt-1 flex-shrink-0" />
                        <span>Video generation with Veo 2 is experimental. It can take several minutes and may occasionally fail due to high demand. Your creation will appear in the "My Creations" tab once it's ready.</span>
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-6">
                        <FormField
                        control={form.control}
                        name="script"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Video Script or Prompt</FormLabel>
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
                                    <FormLabel>Duration: {field.value} seconds</FormLabel>
                                    <FormControl>
                                        <Slider 
                                            defaultValue={[field.value]}
                                            onValueChange={(value) => field.onChange(value[0])}
                                            min={5}
                                            max={8}
                                            step={1}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        <Button type="submit" disabled={isGenerating || hasDailyQuotaBeenUsed()} className="w-full bg-primary hover:bg-primary/90">
                        <Wand2 className="mr-2 h-4 w-4" />
                        {isGenerating ? 'Starting Generation...' : 'Generate Video'}
                        </Button>
                    </form>
                    </Form>
                </CardContent>
                </Card>
            </GradientCard>
        </div>
    </>
  );
}
