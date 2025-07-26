
'use client';

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Code2, LoaderCircle, Copy, Check, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { generateCode } from '@/ai/flows/code-generation-flow';
import { GradientCard } from './gradient-card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Skeleton } from './ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';


const PreviewDialog = ({ code }: { code: string }) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline"><Eye className="mr-2 h-4 w-4" /> Preview</Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl w-full h-[80vh] flex flex-col p-0">
        <DialogHeader className="p-4 border-b">
          <DialogTitle>Code Preview</DialogTitle>
        </DialogHeader>
        <div className="flex-1 p-0">
          <iframe
            srcDoc={code}
            title="Code Preview"
            className="w-full h-full border-0"
            sandbox="allow-scripts"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};


const CodeBlock = ({ language, value }: { language: string; value: string }) => {
  const { toast } = useToast();
  const [hasCopied, setHasCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value).then(() => {
      setHasCopied(true);
      toast({ title: "Copied!", description: "Code has been copied to clipboard." });
      setTimeout(() => setHasCopied(false), 2000);
    });
  };

  return (
    <div className="relative font-sans text-left">
      <div className="flex items-center justify-between bg-zinc-700 px-4 py-1.5 rounded-t-lg">
        <span className="text-xs text-zinc-300">{language || 'code'}</span>
        <Button variant="ghost" size="icon" className="h-6 w-6 text-zinc-300 hover:bg-zinc-600 hover:text-white" onClick={handleCopy}>
          {hasCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span className="sr-only">Copy code</span>
        </Button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={vscDarkPlus}
        customStyle={{ margin: 0, borderRadius: '0 0 0.5rem 0.5rem', padding: '1rem', overflowX: 'auto' }}
        wrapLongLines={true}
        codeTagProps={{ style: { whiteSpace: 'pre-wrap', wordBreak: 'break-all' } }}
      >
        {value}
      </SyntaxHighlighter>
    </div>
  );
};

const formSchema = z.object({
  prompt: z.string().min(1, 'Prompt cannot be empty.'),
  language: z.string().min(1, 'Please select a language.'),
});

type FormData = z.infer<typeof formSchema>;

interface CodeGeneratorProps {
  onBack: () => void;
}

const languages = [
  "HTML", "CSS", "JavaScript", "Python", "Java", "PHP", "SQL", "TypeScript", "Go", "Rust", "Kotlin", "Swift"
];

export default function CodeGenerator({ onBack }: CodeGeneratorProps) {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState('');

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: '',
      language: 'HTML',
    },
  });

  const handleGenerate: SubmitHandler<FormData> = async (data) => {
    setIsGenerating(true);
    setGeneratedCode(null);
    setSelectedLanguage(data.language);
    try {
      const result = await generateCode(data);
      setGeneratedCode(result.code);
    } catch (error) {
      console.error('Code generation error:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate code. Please try again.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <header className="flex items-center p-4 border-b">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft />
          <span className="sr-only">Back</span>
        </Button>
        <h1 className="text-xl font-headline font-bold ml-4">Coding AI</h1>
      </header>

      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <GradientCard>
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Code2 className="text-primary" />
                AI Code Generator
              </CardTitle>
              <CardDescription>
                Generate code snippets in various languages with AI.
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
                            {languages.map((lang) => (
                              <SelectItem key={lang} value={lang}>
                                {lang}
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
                    name="prompt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Prompt</FormLabel>
                        <FormControl>
                          <Textarea placeholder="e.g., Create a responsive login form with validation" {...field} rows={4} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" disabled={isGenerating} className="w-full bg-primary hover:bg-primary/90">
                    {isGenerating ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Code2 className="mr-2 h-4 w-4" />}
                    {isGenerating ? 'Generating...' : 'Generate Code'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </GradientCard>

        {isGenerating && (
            <GradientCard className="mt-8">
                <Card className="bg-card/80 backdrop-blur-sm">
                     <CardHeader>
                        <CardTitle className="font-headline">Generating Code...</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="w-full h-48" />
                    </CardContent>
                </Card>
            </GradientCard>
        )}

        {generatedCode && !isGenerating && (
          <GradientCard className="mt-8">
            <Card className="bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="font-headline">Result</CardTitle>
              </CardHeader>
              <CardContent>
                <CodeBlock language={selectedLanguage.toLowerCase()} value={generatedCode} />
              </CardContent>
              {selectedLanguage.toLowerCase() === 'html' && (
                 <CardFooter>
                    <PreviewDialog code={generatedCode} />
                </CardFooter>
              )}
            </Card>
          </GradientCard>
        )}
      </main>
    </div>
  );
}
