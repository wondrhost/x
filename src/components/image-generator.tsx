
"use client";

import { useState, useRef } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Wand2, Download, Share2, Upload, X, Coins } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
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
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';

const MAX_CREATIONS_STORED = 20;
const IMAGE_GENERATION_COST = 1;

const formSchema = z.object({
  prompt: z.string().min(10, 'Prompt must be at least 10 characters long.'),
  style: z.string().default('photorealistic'),
  resolution: z.string().default('1024x1024'),
});

type FormData = z.infer<typeof formSchema>;

export default function ImageGenerator() {
  const { toast } = useToast();
  const { user, userData, loading, deductCredits } = useAuth();
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState<string>('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        let creations: Creation[] = JSON.parse(localStorage.getItem('wondrAiCreations') || '[]');
        const newCreation: Creation = {
            id: new Date().toISOString(),
            type: 'image',
            dataUrl: imageDataUri,
            prompt: prompt,
            timestamp: Date.now(),
        };
        
        creations.unshift(newCreation);

        if (creations.length > MAX_CREATIONS_STORED) {
            creations = creations.slice(0, MAX_CREATIONS_STORED);
        }

        localStorage.setItem('wondrAiCreations', JSON.stringify(creations));
        window.dispatchEvent(new Event('creations-updated'));
        toast({
            title: 'Saved!',
            description: 'Image automatically saved to My Creations.',
        });
    } catch (error) {
        console.error('Failed to save creation:', error);
        toast({
            variant: 'destructive',
            title: 'Error saving creation',
            description: error instanceof Error && error.message.includes('quota') 
              ? 'Storage is full. The oldest creation was not removed.' 
              : 'Could not save to My Creations.',
        });
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate: SubmitHandler<FormData> = async (data) => {
    if (!user) {
        toast({ variant: 'destructive', title: 'Not Logged In', description: 'You must be logged in to generate images.' });
        router.push('/account');
        return;
    }
    
    if (userData && userData.credits < IMAGE_GENERATION_COST) {
        toast({ variant: 'destructive', title: 'Insufficient Credits', description: 'You do not have enough credits to generate an image.' });
        return;
    }

    setIsGenerating(true);
    setGeneratedImage(null);
    const promptText = data.prompt;
    setCurrentPrompt(promptText);

    const input: GenerateImageInput = {
      prompt: `${promptText}, style: ${data.style}, resolution: ${data.resolution}`,
      photoDataUri: uploadedImage || undefined,
    };

    try {
      await deductCredits(IMAGE_GENERATION_COST);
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
    link.download = `wondr-ai-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleShare = async () => {
    if (!generatedImage) return;
    try {
      const response = await fetch(generatedImage);
      const blob = await response.blob();
      const file = new File([blob], `wondr-ai-image.png`, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'AI Generated Image',
          text: `Image generated with Wondr Ai. Prompt: ${currentPrompt}`,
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
  
  const canGenerate = !isGenerating && !loading && (!user || (userData && userData.credits >= IMAGE_GENERATION_COST));
  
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
                <div className="space-y-2">
                  <FormLabel>Your Photo (Optional)</FormLabel>
                  {uploadedImage ? (
                     <div className="relative group">
                        <Image src={uploadedImage} alt="Uploaded preview" width={512} height={512} className="rounded-lg w-full aspect-square object-cover" />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => {
                            setUploadedImage(null);
                            if(fileInputRef.current) fileInputRef.current.value = '';
                          }}
                        >
                          <X className="h-4 w-4"/>
                        </Button>
                      </div>
                  ) : (
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg hover:bg-muted transition-colors">
                      <Upload className="h-8 w-8 text-muted-foreground" />
                      <span className="mt-2 text-sm text-muted-foreground">Click to upload an image</span>
                    </button>
                  )}
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" className="hidden"/>
                </div>

                <FormField
                  control={form.control}
                  name="prompt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{uploadedImage ? 'Describe what you want to change' : 'Prompt'}</FormLabel>
                      <FormControl>
                        <Textarea placeholder={uploadedImage ? "e.g., make the sky a vibrant sunset" : "e.g., A surrealist painting of a cat playing chess"} {...field} />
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
                                <SelectItem value="1024x1024">1024x1024 (1:1)</SelectItem>
                                <SelectItem value="1792x1024">1792x1024 (16:9)</SelectItem>
                                <SelectItem value="1024x1792">1024x1792 (9:16)</SelectItem>
                            </SelectContent>
                        </Select>
                        </FormItem>
                    )}
                    />
                </div>
                <Button type="submit" disabled={!canGenerate} className="w-full bg-primary hover:bg-primary/90">
                  <Wand2 className="mr-2 h-4 w-4" />
                  {isGenerating ? 'Generating...' : (
                    <div className="flex items-center gap-2">
                      <span>Generate Image</span>
                      <div className="flex items-center gap-1 rounded-full bg-primary-foreground/20 px-2 py-0.5 text-xs">
                        <Coins className="h-3 w-3" />
                        <span>{IMAGE_GENERATION_COST}</span>
                      </div>
                    </div>
                  )}
                </Button>
                 {!user && !loading && (
                    <p className="text-center text-sm text-muted-foreground">
                        Please <Link href="/account" className="underline hover:text-primary">log in</Link> to generate images.
                    </p>
                )}
                {user && userData && userData.credits < IMAGE_GENERATION_COST && (
                    <p className="text-center text-sm text-destructive">
                        You're out of credits!
                    </p>
                )}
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
