
'use client';

import { useState, useRef } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Sparkles, LoaderCircle, Copy, Check, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { generateContent } from '@/ai/flows/ai-writer-flow';
import { GradientCard } from './gradient-card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from './ui/input';

const formSchema = z.object({
  topic: z.string().min(1, 'Topic cannot be empty.'),
  contentType: z.string().min(1, 'Please select a content type.'),
  tone: z.string().min(1, 'Please select a tone.'),
  wordCount: z.coerce.number().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface AiWriterProps {
  onBack: () => void;
}

const contentTypes = ["Ad Copy", "Blog Post Intro", "Marketing Slogan", "Product Description", "Social Media Post", "Blog Post"];
const tones = ["Professional", "Casual", "Witty", "Persuasive", "Informative", "Friendly"];
const wordCounts = [
    { value: 0, label: "Any" },
    { value: 500, label: "500 Words" },
    { value: 1000, label: "1000 Words" },
    { value: 1500, label: "1500 Words" },
    { value: 2000, label: "2000 Words" },
];

export default function AiWriter({ onBack }: AiWriterProps) {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');
  const [hasCopied, setHasCopied] = useState(false);


  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: '',
      contentType: 'Ad Copy',
      tone: 'Professional',
      wordCount: 0,
    },
  });

  const handleGenerate: SubmitHandler<FormData> = async (data) => {
    setIsGenerating(true);
    setGeneratedContent('');
    try {
      const result = await generateContent(data);
      setGeneratedContent(result.content);
    } catch (error) {
      console.error('Content generation error:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate content. Please try again.',
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  const handleCopy = () => {
    if (!generatedContent) return;
    navigator.clipboard.writeText(generatedContent).then(() => {
      setHasCopied(true);
      toast({ title: "Copied!", description: "Content has been copied to clipboard." });
      setTimeout(() => setHasCopied(false), 2000);
    });
  };

  const handleDownload = () => {
    if (!generatedContent) return;
    const blob = new Blob([generatedContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wondr-ai-writer-content.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded!", description: "The content has been downloaded." });
  };


  return (
    <div className="h-full flex flex-col">
      <header className="flex items-center p-4 border-b">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft />
          <span className="sr-only">Back</span>
        </Button>
        <h1 className="text-xl font-headline font-bold ml-4">AI Writer</h1>
      </header>

      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <GradientCard>
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Sparkles className="text-primary" />
                AI Content Generator
              </CardTitle>
              <CardDescription>
                Generate ad copy, blogs, and marketing content with AI.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="topic"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Topic / Product</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., A new smart coffee mug" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <FormField
                        control={form.control}
                        name="contentType"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Content Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                <SelectValue placeholder="Select a content type" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {contentTypes.map((type) => (
                                <SelectItem key={type} value={type}>
                                    {type}
                                </SelectItem>
                                ))}
                            </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="tone"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tone of Voice</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                <SelectValue placeholder="Select a tone" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {tones.map((tone) => (
                                <SelectItem key={tone} value={tone}>
                                    {tone}
                                </SelectItem>
                                ))}
                            </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                   </div>

                    <FormField
                        control={form.control}
                        name="wordCount"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Word Count</FormLabel>
                            <Select onValueChange={(value) => field.onChange(Number(value))} defaultValue={String(field.value)}>
                            <FormControl>
                                <SelectTrigger>
                                <SelectValue placeholder="Select word count" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {wordCounts.map((count) => (
                                <SelectItem key={count.value} value={String(count.value)}>
                                    {count.label}
                                </SelectItem>
                                ))}
                            </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                        )}
                    />

                  <Button type="submit" disabled={isGenerating} className="w-full bg-primary hover:bg-primary/90">
                    {isGenerating ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    {isGenerating ? 'Generating...' : 'Generate Content'}
                  </Button>

                  {(isGenerating || generatedContent) && (
                     <FormItem className="relative pt-4">
                        <FormLabel>Generated Content</FormLabel>
                        <FormControl>
                          <Textarea value={isGenerating ? 'AI is thinking...' : generatedContent} readOnly rows={8} className="bg-muted"/>
                        </FormControl>
                         {!isGenerating && generatedContent && (
                            <div className="absolute top-12 right-2 flex flex-col gap-1">
                                <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={handleCopy}>
                                    {hasCopied ? <Check className="h-4 w-4 text-green-500"/> : <Copy className="h-4 w-4"/>}
                                </Button>
                                <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={handleDownload}>
                                    <Download className="h-4 w-4"/>
                                </Button>
                            </div>
                         )}
                      </FormItem>
                  )}
                </form>
              </Form>
            </CardContent>
          </Card>
        </GradientCard>
      </main>
    </div>
  );
}
