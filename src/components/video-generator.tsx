
"use client";

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Clapperboard, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { startVideoGeneration } from '@/ai/flows/video-generation-flows';
import type { Creation } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';
import { GradientCard } from './gradient-card';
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
          title: 'Generation Started!',
          description: 'The oldest creation was removed. Check "My Creations" for progress.',
      });
    } catch (error) {
       console.error('Failed to save creation after deleting oldest:', error);
       toast({
          variant: 'destructive',
          title: 'Error starting generation',
          description: 'Could not save to My Creations.',
       });
    } finally {
      setPendingCreation(null);
      setShowQuotaDialog(false);
    }
  };


  const savePlaceholderCreation = (operationId: string, script: string, duration: number) => {
    const newCreation: Creation = {
      id: uuidv4(),
      type: 'video' as const,
      status: 'processing',
      operationId,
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
          title: 'Generation Started!',
          description: 'Your video is being created. Check the "My Creations" tab for progress.',
      });
      form.reset();
    } catch (error: any) {
        console.error('Failed to save placeholder creation:', error);
        if (error.name === 'QuotaExceededError') {
             setPendingCreation(newCreation);
             setShowQuotaDialog(true);
        } else {
             toast({
                variant: 'destructive',
                title: 'Error starting generation',
                description: 'Could not save to My Creations.',
            });
        }
    }
  };

  const handleGenerate: SubmitHandler<FormData> = async (data) => {
    setIsGenerating(true);
    
    try {
      const result = await startVideoGeneration({
        script: data.script,
        duration: data.duration,
      });

      if (result.operationId) {
        savePlaceholderCreation(result.operationId, data.script, data.duration);
      } else {
        throw new Error('Failed to get an operation ID.');
      }
    } catch (error: any) {
      console.error('Video generation error:', error);
      const errorMessage = error.message || 'An unknown error occurred';
      if (errorMessage.includes('429')) {
        toast({
          variant: 'destructive',
          title: 'Server Busy',
          description: 'The video generation service is currently at capacity. Please try again in a few moments.',
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to start video generation. This can happen due to high demand. Please try again later.',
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
                    {isGenerating ? 'Starting...' : 'Generate Video'}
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
