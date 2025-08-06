
"use client";

import { useState, useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Clapperboard, Wand2, Info, Lock, Zap, Mail, CheckCircle, Clock, Diamond } from 'lucide-react';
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
import { Input } from './ui/input';
import { useCredits } from '@/hooks/use-credits';
import { useRouter } from 'next/navigation';

const VIDEO_GENERATION_COST = 7;

const formSchema = z.object({
  script: z.string().min(10, 'Script must be at least 10 characters long.'),
  duration: z.number().min(5).max(8),
});

type FormData = z.infer<typeof formSchema>;


const UnlockCard = () => {
    const { toast } = useToast();
    const [email, setEmail] = useState('');
    const { requestAccess, accessRequested } = useUnlockedStatus('videoGenerator');

    const handleRequestAccess = () => {
        if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
            toast({ variant: 'destructive', title: 'Error', description: 'Please enter a valid email address.'});
            return;
        }
        
        requestAccess();
        toast({
            title: 'Request Received!',
            description: 'You are on the waitlist. Access will be granted in 7-8 hours.',
        });
    };
    
    if (accessRequested) {
         return (
             <GradientCard>
                <Card className="bg-card/80 backdrop-blur-sm">
                    <CardHeader className="text-center items-center">
                         <div className="mx-auto bg-blue-500/10 p-3 rounded-full w-fit">
                            <div className="bg-blue-500/20 p-3 rounded-full w-fit">
                                <Clock className="h-8 w-8 text-blue-500" />
                            </div>
                        </div>
                        <CardTitle className="font-headline mt-4">You're on the Waitlist!</CardTitle>
                        <CardDescription>
                            You have been added to the early access list. The video generation feature will be automatically unlocked for you in approximately 7-8 hours.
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
  const { credits, deductCredits } = useCredits();
  const router = useRouter();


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

    if (credits < VIDEO_GENERATION_COST) {
        toast({
            variant: 'destructive',
            title: 'Not enough credits',
            description: `You need ${VIDEO_GENERATION_COST} credits for video generation.`,
            action: <Button onClick={() => router.push('/#buy-credits')}>Buy Credits</Button>
        });
        return;
    }

    setIsGenerating(true);
    
    try {
      const result = await startVideoGeneration({ script: data.script, duration: data.duration });
      if (result.operationId) {
        deductCredits(VIDEO_GENERATION_COST);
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
                <CardTitle className="font-headline flex items-center justify-between">
                    <div className='flex items-center gap-2'>
                        <Clapperboard className="text-primary" />
                        Video Generation
                    </div>
                     <div className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                        <Diamond className="h-4 w-4 text-yellow-400"/>
                        <span>{VIDEO_GENERATION_COST} Credits</span>
                    </div>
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
