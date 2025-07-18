"use client";

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Wand2, Download, Share2 } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { generateImage, type GenerateImageInput } from '@/ai/flows/generate-image-from-prompt';
import type { Creation } from '@/lib/types';
import { GradientCard } from './gradient-card';

const formSchema = z.object({
  prompt: z.string().min(10, 'Prompt must be at least 10 characters long.'),
  style: z.string().default('photorealistic'),
  resolution: z.string().default('1024x1024'),
});

type FormData = z.infer<typeof formSchema>;

export default function ImageGenerator() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState<string>('');

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: '',
      style: 'photorealistic',
      resolution: '1024x1024',
    },
  });

  const saveCreation = (imageDataUri: string, prompt: string) => {
    if (!imageDataUri || !prompt) return;
    try {
        const creations: Creation[] = JSON.parse(localStorage.getItem('geminiVisionCreations') || '[]');
        const newCreation: Creation = {
            id: new Date().toISOString(),
            type: 'image',
            dataUrl: imageDataUri,
            prompt: prompt,
            timestamp: Date.now(),
        };
        creations.unshift(newCreation);
        localStorage.setItem('geminiVisionCreations', JSON.stringify(creations));
        window.dispatchEvent(new Event('creations-updated'));
        toast({
            title: 'Saved!',
            description: 'Image automatically saved to My Creations.',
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

  const handleGenerate: SubmitHandler<FormData> = async (data) => {
    setIsGenerating(true);
    setGeneratedImage(null);
    const promptText = data.prompt;
    setCurrentPrompt(promptText);

    const input: GenerateImageInput = {
      prompt: `${promptText}, style: ${data.style}, resolution: ${data.resolution}`,
    };

    try {
      const result = await generateImage(input);
      if (result.imageDataUri) {
        setGeneratedImage(result.imageDataUri);
        saveCreation(result.imageDataUri, promptText);
      } else {
        throw new Error('Image generation failed to produce an image.');
      }
    } catch (error) {
      console.error('Image generation error:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate image. Please try again.',
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `gemini-vision-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleShare = async () => {
    if (!generatedImage) return;
    try {
      const response = await fetch(generatedImage);
      const blob = await response.blob();
      const file = new File([blob], `gemini-vision-image.png`, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'AI Generated Image',
          text: `Image generated with GeminiVision. Prompt: ${currentPrompt}`,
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
        description: 'Could not share the image.',
      });
    }
  };

  return (
    <div className="space-y-8">
      <GradientCard>
        <Card className="bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Wand2 className="text-primary" />
              Image Generation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="prompt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prompt</FormLabel>
                      <FormControl>
                        <Textarea placeholder="e.g., A surrealist painting of a cat playing chess on the moon" {...field} />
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
                                <SelectItem value="photorealistic">Photorealistic</SelectItem>
                                <SelectItem value="anime">Anime</SelectItem>
                                <SelectItem value="cyberpunk">Cyberpunk</SelectItem>
                                <SelectItem value="fantasy-art">Fantasy Art</SelectItem>
                                <SelectItem value="isometric">Isometric</SelectItem>
                            </SelectContent>
                        </Select>
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="resolution"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Resolution</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a resolution" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="1024x1024">1024x1024</SelectItem>
                                <SelectItem value="1792x1024">1792x1024 (Wide)</SelectItem>
                                <SelectItem value="1024x1792">1024x1792 (Tall)</SelectItem>
                            </SelectContent>
                        </Select>
                        </FormItem>
                    )}
                    />
                </div>
                <Button type="submit" disabled={isGenerating} className="w-full bg-primary hover:bg-primary/90">
                  <Wand2 className="mr-2 h-4 w-4" />
                  {isGenerating ? 'Generating...' : 'Generate Image'}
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
                <CardTitle className="font-headline">Generating your masterpiece...</CardTitle>
            </CardHeader>
            <CardContent>
                <Skeleton className="w-full aspect-square rounded-lg" />
            </CardContent>
          </Card>
        </GradientCard>
      )}

      {generatedImage && (
         <GradientCard>
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline">Result</CardTitle>
            </CardHeader>
            <CardContent>
              <Image
                src={generatedImage}
                alt={currentPrompt}
                width={1024}
                height={1024}
                className="rounded-lg shadow-lg shadow-black/30"
                unoptimized
              />
            </CardContent>
            <CardFooter className="flex justify-center gap-4">
              <Button variant="outline" onClick={handleDownload}><Download className="mr-2" /> Download</Button>
              <Button variant="outline" onClick={handleShare}><Share2 className="mr-2" /> Share</Button>
            </CardFooter>
          </Card>
        </GradientCard>
      )}
    </div>
  );
}
