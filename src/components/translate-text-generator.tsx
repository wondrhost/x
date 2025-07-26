
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Languages, ArrowRightLeft, LoaderCircle, Copy, Check, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { translateText, getSupportedLanguages } from '@/ai/flows/translate-text-flow';
import { GradientCard } from './gradient-card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from './ui/skeleton';

const formSchema = z.object({
  text: z.string().min(1, 'Text cannot be empty.'),
  sourceLanguage: z.string().min(1, 'Please select a source language.'),
  targetLanguage: z.string().min(1, 'Please select a target language.'),
});

type FormData = z.infer<typeof formSchema>;

interface TranslateTextGeneratorProps {
  onBack: () => void;
}

const LanguageSelect = ({ field, languages, placeholder, isLoading }: any) => (
  <Select onValueChange={field.onChange} defaultValue={field.value}>
    <FormControl>
      <SelectTrigger disabled={isLoading}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
    </FormControl>
    <SelectContent>
      {Object.entries(languages).map(([code, name]) => (
        <SelectItem key={name as string} value={name as string}>
          {name as string}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

export default function TranslateTextGenerator({ onBack }: TranslateTextGeneratorProps) {
  const { toast } = useToast();
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState('');
  const [languages, setLanguages] = useState<Record<string, string>>({});
  const [loadingLanguages, setLoadingLanguages] = useState(true);
  const [hasCopied, setHasCopied] = useState(false);

  useEffect(() => {
    async function fetchLanguages() {
      try {
        const supportedLangs = await getSupportedLanguages();
        
        // The API provides 'auto' and some duplicate names (e.g. 'Hebrew' for 'he' and 'iw').
        // We filter these out to prevent errors and provide a cleaner list.
        const uniqueLangs: Record<string, string> = {};
        const seenNames = new Set();

        for (const [code, name] of Object.entries(supportedLangs)) {
            if (code !== 'auto' && !seenNames.has(name)) {
                uniqueLangs[code] = name as string;
                seenNames.add(name);
            }
        }
        
        setLanguages(uniqueLangs);
      } catch (error) {
        console.error('Failed to fetch languages:', error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load languages.' });
      } finally {
        setLoadingLanguages(false);
      }
    }
    fetchLanguages();
  }, [toast]);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: '',
      sourceLanguage: 'English',
      targetLanguage: 'Hindi',
    },
  });

  const handleTranslate: SubmitHandler<FormData> = async (data) => {
    setIsTranslating(true);
    setTranslatedText('');
    try {
      const result = await translateText(data);
      setTranslatedText(result.translatedText);
    } catch (error) {
      console.error('Translation error:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to translate text. Please try again.',
      });
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSwapLanguages = () => {
    const source = form.getValues('sourceLanguage');
    const target = form.getValues('targetLanguage');
    form.setValue('sourceLanguage', target);
    form.setValue('targetLanguage', source);
  };
  
  const handleCopy = () => {
    if (!translatedText) return;
    navigator.clipboard.writeText(translatedText).then(() => {
      setHasCopied(true);
      toast({ title: "Copied!", description: "Translated text has been copied to clipboard."});
      setTimeout(() => setHasCopied(false), 2000);
    });
  };

  const handleDownload = () => {
    if (!translatedText) return;
    const blob = new Blob([translatedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'translation.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded!", description: "The translated text has been downloaded." });
  };

  return (
    <div className="h-full flex flex-col">
      <header className="flex items-center p-4 border-b">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft />
          <span className="sr-only">Back</span>
        </Button>
        <h1 className="text-xl font-headline font-bold ml-4">Translate Text</h1>
      </header>

      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <GradientCard>
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Languages className="text-primary" />
                AI Translator
              </CardTitle>
              <CardDescription>
                Translate text between dozens of languages with AI.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleTranslate)} className="space-y-4">
                  
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4">
                    <FormField
                      control={form.control}
                      name="sourceLanguage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>From</FormLabel>
                          {loadingLanguages ? <Skeleton className="h-10 w-full"/> : <LanguageSelect field={field} languages={languages} placeholder="Source Language" isLoading={loadingLanguages}/>}
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex justify-center md:mt-6">
                        <Button type="button" variant="ghost" size="icon" onClick={handleSwapLanguages} disabled={loadingLanguages}>
                            <ArrowRightLeft className="h-5 w-5" />
                        </Button>
                    </div>
                     <FormField
                      control={form.control}
                      name="targetLanguage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>To</FormLabel>
                           {loadingLanguages ? <Skeleton className="h-10 w-full"/> : <LanguageSelect field={field} languages={languages} placeholder="Target Language" isLoading={loadingLanguages}/>}
                           <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="text"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Text to Translate</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Enter text to translate..." {...field} rows={5} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <Button type="submit" disabled={isTranslating || loadingLanguages} className="w-full bg-primary hover:bg-primary/90">
                    {isTranslating ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Languages className="mr-2 h-4 w-4" />}
                    {isTranslating ? 'Translating...' : 'Translate'}
                  </Button>

                  {(isTranslating || translatedText) && (
                     <FormItem className="relative">
                        <FormLabel>Translated Text</FormLabel>
                        <FormControl>
                          <Textarea value={isTranslating ? 'Translating...' : translatedText} readOnly rows={5} className="bg-muted"/>
                        </FormControl>
                         {!isTranslating && translatedText && (
                            <div className="absolute top-8 right-2 flex flex-col gap-1">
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
