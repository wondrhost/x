
'use client';

import { useState, useRef } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, AudioLines, Download, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';
import { GradientCard } from './gradient-card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const formSchema = z.object({
  text: z.string().min(1, 'Text cannot be empty.').max(500, 'Text cannot exceed 500 characters.'),
  language: z.enum(['english', 'hindi']),
});

type FormData = z.infer<typeof formSchema>;

interface TextToSpeechGeneratorProps {
  onBack: () => void;
}

export default function TextToSpeechGenerator({ onBack }: TextToSpeechGeneratorProps) {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedAudio, setGeneratedAudio] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: '',
      language: 'english',
    },
  });

  const handleGenerate: SubmitHandler<FormData> = async (data) => {
    setIsGenerating(true);
    setGeneratedAudio(null);
    try {
      const result = await textToSpeech({ text: data.text, language: data.language });
      setGeneratedAudio(result.audioDataUri);
    } catch (error) {
      console.error('Text to speech error:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate audio. Please try again.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedAudio) return;
    const link = document.createElement('a');
    link.href = generatedAudio;
    link.download = `wondr-ai-tts-${Date.now()}.wav`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div className="h-full flex flex-col">
        <header className="flex items-center p-4 border-b">
            <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft />
            <span className="sr-only">Back</span>
            </Button>
            <h1 className="text-xl font-headline font-bold ml-4">Text to Speech</h1>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
            <GradientCard>
                <Card className="bg-card/80 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="font-headline flex items-center gap-2">
                            <AudioLines className="text-primary" />
                            AI Voice Generator
                        </CardTitle>
                        <CardDescription>
                            Convert your text into high-quality audio using AI.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="language"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Language</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                        <SelectValue placeholder="Select a language" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="english">English</SelectItem>
                                        <SelectItem value="hindi">Hindi</SelectItem>
                                    </SelectContent>
                                    </Select>
                                </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="text"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Your Text</FormLabel>
                                    <FormControl>
                                    <Textarea placeholder="Enter text here to convert to speech..." {...field} rows={6} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <Button type="submit" disabled={isGenerating} className="w-full bg-primary hover:bg-primary/90">
                                {isGenerating ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <AudioLines className="mr-2 h-4 w-4" />}
                                {isGenerating ? 'Generating...' : 'Generate Audio'}
                            </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </GradientCard>

            {generatedAudio && (
                 <GradientCard className="mt-8">
                    <Card className="bg-card/80 backdrop-blur-sm">
                        <CardHeader>
                            <CardTitle className="font-headline">Result</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <audio ref={audioRef} src={generatedAudio} controls className="w-full" />
                        </CardContent>
                        <CardFooter>
                            <Button variant="outline" onClick={handleDownload} className="w-full">
                                <Download className="mr-2"/>
                                Download Audio
                            </Button>
                        </CardFooter>
                    </Card>
                </GradientCard>
            )}
        </main>
    </div>
  );
}
