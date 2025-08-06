
"use client";

import { useState, useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Clapperboard, Wand2, Info, Lock, Zap, Mail, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { startVideoGeneration } from '@/ai/flows/video-generation-flows';
import type { Creation } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';
import { GradientCard } from './gradient-card';
import { useUnlockedStatus } from '@/hooks/use-unlocked-status';
import Link from 'next/link';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';

const formSchema = z.object({
  script: z.string().min(10, 'Script must be at least 10 characters long.'),
  duration: z.number().min(5).max(8),
});

type FormData = z.infer<typeof formSchema>;


const UnlockCard = () => {
    const { toast } = useToast();
    const [email, setEmail] = useState('');
    const { unlockFeature } = useUnlockedStatus('videoGenerator');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleRequestAccess = () => {
        if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
            toast({ variant: 'destructive', title: 'Error', description: 'Please enter a valid email address.'});
            return;
        }
        // Here you would typically send the email to your backend/waitlist service
        console.log(`Email submitted for early access: ${email}`);
        
        unlockFeature();
        setIsSubmitted(true);
        toast({
            title: 'Request Received!',
            description: 'You now have early access to video generation.',
        });
    };
    
    if (isSubmitted) {
         return (
             <GradientCard>
                <Card className="bg-card/80 backdrop-blur-sm">
                    <CardHeader className="text-center items-center">
                         <div className="mx-auto bg-green-500/10 p-3 rounded-full w-fit">
                            <div className="bg-green-500/20 p-3 rounded-full w-fit">
                                <CheckCircle className="h-8 w-8 text-green-500" />
                            </div>
                        </div>
                        <CardTitle className="font-headline mt-4">Access Granted!</CardTitle>
                        <CardDescription>
                            You have been granted early access. Refresh the page if the feature doesn't appear.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </GradientCard>
         )
    }

    return (
        <GradientCard>
            <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader className="text-center items-center">
                    <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
                        <div className="bg-primary/20 p-3 rounded-full w-fit">
                            <Lock className="h-8 w-8 text-primary" />
                        </div>
                    </div>
                    <CardTitle className="font-headline mt-4">Get Early Access</CardTitle>
                    <CardDescription>
                        Video generation is in a limited-access phase. Enter your email to join the waitlist. Access is typically granted within 7-8 hours.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                            type="email"
                            placeholder="Enter your email"
                            className="pl-10"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <Button className="w-full" size="lg" onClick={handleRequestAccess}>
                        <Zap className="mr-2" />
                        Request Early Access
                    </Button>
                </CardContent>
            </Card>
        </GradientCard>
    )
}

export default function VideoGenerator() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const { isUnlocked } = useUnlockedStatus('videoGenerator');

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
    if (!isUnlocked) {
        toast({
            variant: 'destructive',
            title: 'Feature Locked',
            description: 'Please request early access to generate videos.',
        });
        return;
    }
    setIsGenerating(true);
    
    try {
      const result = await startVideoGeneration({ script: data.script, duration: data.duration });
      if (result.operationId) {
        saveCreation(result.operationId, data.script, data.duration);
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
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to start video generation. This can be due to high demand. Please try again later.',
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  if (!isUnlocked) {
    return (
        <div className="p-4 md:p-6">
            <UnlockCard />
        </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-8">
        <GradientCard>
            <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                <Clapperboard className="text-primary" />
                Video Generation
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

                    <Button type="submit" disabled={isGenerating} className="w-full bg-primary hover:bg-primary/90">
                    <Wand2 className="mr-2 h-4 w-4" />
                    {isGenerating ? 'Starting Generation...' : 'Generate Video'}
                    </Button>
                </form>
                </Form>
            </CardContent>
            </Card>
        </GradientCard>
    </div>
  );
}
