"use client";

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Clapperboard, Download, Share2, Save } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { generateVideoFromScript, type GenerateVideoFromScriptInput } from '@/ai/flows/generate-video-from-script';
import { GradientCard } from '@/components/gradient-card';
import type { Creation } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Terminal } from "lucide-react"

const formSchema = z.object({
  script: z.string().min(10, 'Script must be at least 10 characters long.'),
  duration: z.string().default('5s'),
  style: z.string().default('cinematic'),
});

type FormData = z.infer<typeof formSchema>;

export default function VideoGenerator() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [currentScript, setCurrentScript] = useState<string>('');

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      script: '',
      duration: '5s',
      style: 'cinematic',
    },
  });

  const handleGenerate: SubmitHandler<FormData> = async (data) => {
    setIsGenerating(true);
    setGeneratedVideo(null);
    setCurrentScript(data.script);

    const input: GenerateVideoFromScriptInput = {
      script: `A short video, ${data.duration} long. Style: ${data.style}. Script: ${data.script}`,
    };

    try {
      const result = await generateVideoFromScript(input);
      if (result.media) {
        setGeneratedVideo(result.media);
      } else {
        throw new Error('Video generation failed to produce media.');
      }
    } catch (error) {
      console.error('Video generation error:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate video. Please try again.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    if (!generatedVideo || !currentScript) return;
    try {
        const creations: Creation[] = JSON.parse(localStorage.getItem('geminiVisionCreations') || '[]');
        const newCreation: Creation = {
            id: new Date().toISOString(),
            type: 'video',
            dataUrl: generatedVideo,
            prompt: currentScript,
            timestamp: Date.now(),
        };
        creations.unshift(newCreation);
        localStorage.setItem('geminiVisionCreations', JSON.stringify(creations));
        window.dispatchEvent(new Event('creations-updated'));
        toast({
            title: 'Saved!',
            description: 'Video saved to My Creations.',
        });
    } catch (error) {
        console.error('Failed to save creation:', error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not save to My Creations.',
        });
    }
  };
  
  const handleDownload = () => {
    if (!generatedVideo) return;
    const link = document.createElement('a');
    link.href = generatedVideo;
    link.download = `gemini-vision-video-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleShare = async () => {
     if (!generatedVideo) return;
    try {
      const response = await fetch(generatedVideo);
      const blob = await response.blob();
      const file = new File([blob], `gemini-vision-video.png`, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'AI Generated Video',
          text: `Video generated with GeminiVision. Script: ${currentScript}`,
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
    <div className="space-y-8">
      <Alert>
        <Terminal className="h-4 w-4" />
        <AlertTitle>Developer Note</AlertTitle>
        <AlertDescription>
          Video generation is not yet supported by this starter kit. This tab generates a representative image instead.
        </AlertDescription>
      </Alert>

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
                      <FormLabel>Script / Scenario</FormLabel>
                      <FormControl>
                        <Textarea placeholder="e.g., A drone shot flying over a futuristic city at night, neon lights reflecting on wet streets." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                    control={form.control}
                    name="style"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Style</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a style" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="cinematic">Cinematic</SelectItem>
                                <SelectItem value="animated">Animated</SelectItem>
                                <SelectItem value="documentary">Documentary</SelectItem>
                                <SelectItem value="vlog">Vlog Style</SelectItem>
                            </SelectContent>
                        </Select>
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Duration</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a duration" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="5s">5 seconds</SelectItem>
                                <SelectItem value="10s">10 seconds</SelectItem>
                                <SelectItem value="15s">15 seconds</SelectItem>
                            </SelectContent>
                        </Select>
                        </FormItem>
                    )}
                    />
                </div>
                <Button type="submit" disabled={isGenerating} className="w-full bg-primary hover:bg-primary/90">
                  <Clapperboard className="mr-2 h-4 w-4" />
                  {isGenerating ? 'Generating...' : 'Generate Video'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </GradientCard>
      
      {isGenerating && (
        <GradientCard>
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
                <CardTitle className="font-headline">Crafting your video...</CardTitle>
            </CardHeader>
            <CardContent>
                <Skeleton className="w-full aspect-video rounded-lg" />
            </CardContent>
          </Card>
        </GradientCard>
      )}

      {generatedVideo && (
         <GradientCard>
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline">Result</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="relative aspect-video w-full">
                    <Image
                        src={generatedVideo}
                        alt={currentScript}
                        layout="fill"
                        objectFit="cover"
                        className="rounded-lg shadow-lg shadow-black/30"
                        unoptimized
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <p className="text-white text-lg font-bold">Video Placeholder</p>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" onClick={handleDownload}><Download className="mr-2" /> Download</Button>
              <Button variant="outline" onClick={handleShare}><Share2 className="mr-2" /> Share</Button>
              <Button variant="outline" onClick={handleSave}><Save className="mr-2" /> Save</Button>
            </CardFooter>
          </Card>
        </GradientCard>
      )}
    </div>
  );
}
