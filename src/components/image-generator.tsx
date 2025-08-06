
"use client";

import { useState, useRef, useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Wand2, Download, Share2, Upload, X, Diamond } from 'lucide-react';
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
import { useCredits } from '@/hooks/use-credits';
import { useRouter } from 'next/navigation';

const IMAGE_GENERATION_COST = 2;

const formSchema = z.object({
  prompt: z.string().min(10, 'Prompt must be at least 10 characters long.'),
  style: z.string().default('photorealistic'),
  aspectRatio: z.string().default('1024x1024'),
  quality: z.string().default('hd'),
});

type FormData = z.infer<typeof formSchema>;

export default function ImageGenerator() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState<string>('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isAutoSaveEnabled, setIsAutoSaveEnabled] = useState(true);
  const [showQuotaDialog, setShowQuotaDialog] = useState(false);
  const [pendingCreation, setPendingCreation] = useState<Creation | null>(null);
  const { credits, deductCredits } = useCredits();
  const router = useRouter();

  useEffect(() => {
    try {
      const savedState = localStorage.getItem('wondrAiAutoSave');
      if (savedState !== null) {
        setIsAutoSaveEnabled(JSON.parse(savedState));
      }
    } catch(e) {
      console.error("Could not read auto-save setting from local storage", e);
    }
  }, []);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: '',
      style: 'photorealistic',
      aspectRatio: '1024x1024',
      quality: 'hd',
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


  const saveCreation = (imageDataUri: string, prompt: string, style: string, aspectRatio: string, quality: string) => {
    if (!imageDataUri || !prompt) return;

    const newCreation: Creation = {
      id: uuidv4(),
      type: 'image' as const,
      dataUrl: imageDataUri,
      prompt,
      style,
      aspectRatio,
      quality,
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
          description: 'Image automatically saved to My Creations.',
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
    if (credits < IMAGE_GENERATION_COST) {
        toast({
            variant: 'destructive',
            title: 'Not enough credits',
            description: `You need ${IMAGE_GENERATION_COST} credits for image generation.`,
            action: <Button onClick={() => router.push('/#buy-credits')}>Buy Credits</Button>
        });
        return;
    }

    setIsGenerating(true);
    setGeneratedImage(null);
    const promptText = data.prompt;
    setCurrentPrompt(promptText);

    const input: GenerateImageInput = {
      prompt: `${promptText}, style: ${data.style}, aspect ratio: ${data.aspectRatio}, quality: ${data.quality}`,
      photoDataUri: uploadedImage || undefined,
    };

    try {
      const result = await generateImage(input);
      if (result.imageDataUri) {
        deductCredits(IMAGE_GENERATION_COST);
        setGeneratedImage(result.imageDataUri);
        if (isAutoSaveEnabled) {
          saveCreation(result.imageDataUri, promptText, data.style, data.aspectRatio, data.quality);
        }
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

      <div className="p-4 md:p-6 space-y-8">
        <GradientCard>
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Wand2 className="text-primary" />
                    Image Generation
                </div>
                <div className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <Diamond className="h-4 w-4 text-yellow-400"/>
                    <span>{IMAGE_GENERATION_COST} Credits</span>
                </div>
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
                      name="aspectRatio"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Aspect Ratio</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                              <SelectTrigger>
                                  <SelectValue placeholder="Select an aspect ratio" />
                              </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                  <SelectItem value="1024x1024">Square (1:1)</SelectItem>
                                  <SelectItem value="1792x1024">Widescreen (16:9)</SelectItem>
                                  <SelectItem value="1024x1792">Portrait (9:16)</SelectItem>
                              </SelectContent>
                          </Select>
                          </FormItem>
                      )}
                      />
                  </div>
                  <FormField
                      control={form.control}
                      name="quality"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Quality</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                              <SelectTrigger>
                                  <SelectValue placeholder="Select quality" />
                              </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                  <SelectItem value="hd">Standard (HD)</SelectItem>
                                  <SelectItem value="4k">High (4K)</SelectItem>
                                  <SelectItem value="8k">Ultra (8K)</SelectItem>
                              </SelectContent>
                          </Select>
                          </FormItem>
                      )}
                      />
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
    </>
  );
}
