
"use client";

import { useState, useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Clapperboard, Wand2, Info, Lock, Zap, HelpCircle } from 'lucide-react';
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


const VerifyPurchaseDialog = () => {
    const { toast } = useToast();
    const [transactionId, setTransactionId] = useState('');
    const { verifyPurchase, claimedTransactionId } = useUnlockedStatus('videoGenerator');
    const [isClaimed, setIsClaimed] = useState(false);

    useEffect(() => {
        if (claimedTransactionId) {
            setIsClaimed(true);
        }
    }, [claimedTransactionId]);

    const handleVerify = () => {
        if (isClaimed) return;

        if (!transactionId.trim()) {
            toast({ variant: 'destructive', title: 'Error', description: 'Please enter a valid Transaction ID.'});
            return;
        }
        const success = verifyPurchase(transactionId);
        if (success) {
            toast({
                title: 'Purchase Verified!',
                description: 'Video generation has been unlocked.',
            });
            setTransactionId('');
            setIsClaimed(true);
        } else {
            toast({
                variant: 'destructive',
                title: 'Verification Failed',
                description: 'The transaction ID could not be verified. Please check and try again.',
            });
        }
    };
    
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="link" size="sm" className="text-muted-foreground">Already Paid? Verify Purchase</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Verify Your Purchase</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <p className="text-sm text-muted-foreground">
                        Enter the Transaction ID / UPI Transaction ID from your payment to unlock video generation.
                    </p>
                    <div className="grid gap-2">
                        <Label htmlFor="transaction-id">Transaction ID</Label>
                        <Input 
                            id="transaction-id" 
                            value={isClaimed ? claimedTransactionId || 'Purchase Claimed' : transactionId}
                            onChange={(e) => setTransactionId(e.target.value)}
                            placeholder="Enter your Transaction ID"
                            disabled={isClaimed}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
                    <Button onClick={handleVerify} disabled={isClaimed}>
                        {isClaimed ? 'Already Claimed' : 'Verify'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

const UnlockCard = () => (
    <GradientCard>
        <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader className="text-center">
                <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
                    <div className="bg-primary/20 p-3 rounded-full w-fit">
                        <Lock className="h-8 w-8 text-primary" />
                    </div>
                </div>
                <CardTitle className="font-headline mt-4">Unlock Video Generation</CardTitle>
                <CardDescription>
                    Get unlimited access to AI video creation.
                </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
                <p className="text-4xl font-bold">
                    <span className="text-2xl text-muted-foreground line-through">₹99</span> ₹50
                </p>
                <p className="text-sm text-primary font-semibold">Limited Time Offer</p>
                <div className="my-4 p-2 bg-muted rounded-lg">
                  <p className="text-sm">Pay using UPI to:</p>
                  <p className="font-mono text-base text-primary">priyanshu991p@okhdfcbank</p>
                </div>
                <Link href="upi://pay?pa=priyanshu991p@okhdfcbank&pn=Wondr%20AI&am=50&cu=INR&tn=Unlock%20Wondr%20AI%20Video%20Generation" target="_blank" rel="noopener noreferrer">
                    <Button className="w-full mt-2" size="lg">
                        <Zap className="mr-2" />
                        Pay Now & Unlock
                    </Button>
                </Link>
            </CardContent>
            <CardFooter className="justify-center">
                <VerifyPurchaseDialog />
            </CardFooter>
        </Card>
    </GradientCard>
)

export default function VideoGenerator() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const { isUnlocked, checkStatus } = useUnlockedStatus('videoGenerator');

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
            description: 'Please unlock this feature to generate videos.',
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
