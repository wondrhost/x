
'use client';

import { useState, useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Code2, LoaderCircle, Copy, Check, Eye, Download, Trash2, History } from 'lucide-react';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { v4 as uuidv4 } from 'uuid';
import { formatDistanceToNow } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";


interface CodeCreation {
    id: string;
    prompt: string;
    language: string;
    code: string;
    timestamp: string;
}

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
  
   const handleDownload = () => {
    const extensionMap: { [key: string]: string } = {
      html: 'html',
      css: 'css',
      javascript: 'js',
      python: 'py',
      java: 'java',
      php: 'php',
      sql: 'sql',
      typescript: 'ts',
      go: 'go',
      rust: 'rs',
      kotlin: 'kt',
      swift: 'swift',
    };
    const extension = extensionMap[language.toLowerCase()] || 'txt';
    const blob = new Blob([value], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wondr-ai-code.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded!", description: "The code has been downloaded." });
  };


  return (
    <div className="relative font-sans text-left">
      <div className="flex items-center justify-between bg-zinc-700 px-4 py-1.5 rounded-t-lg">
        <span className="text-xs text-zinc-300">{language || 'code'}</span>
         <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-6 w-6 text-zinc-300 hover:bg-zinc-600 hover:text-white" onClick={handleCopy}>
            {hasCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span className="sr-only">Copy code</span>
          </Button>
           <Button variant="ghost" size="icon" className="h-6 w-6 text-zinc-300 hover:bg-zinc-600 hover:text-white" onClick={handleDownload}>
            <Download className="h-4 w-4" />
            <span className="sr-only">Download code</span>
          </Button>
        </div>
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
  const [generatedCode, setGeneratedCode] = useState<CodeCreation | null>(null);
  const [history, setHistory] = useState<CodeCreation[]>([]);

  useEffect(() => {
    try {
        const savedHistory = localStorage.getItem('wondrAiCodeCreations');
        if (savedHistory) {
            setHistory(JSON.parse(savedHistory));
        }
    } catch(e) {
        console.error("Failed to load history from localStorage", e);
    }
  }, []);

  useEffect(() => {
    try {
        localStorage.setItem('wondrAiCodeCreations', JSON.stringify(history));
    } catch (e) {
        console.error("Failed to save history to localStorage", e);
    }
  }, [history]);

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
    try {
      const result = await generateCode(data);
      const newCreation: CodeCreation = {
          id: uuidv4(),
          prompt: data.prompt,
          language: data.language,
          code: result.code,
          timestamp: new Date().toISOString(),
      };
      setGeneratedCode(newCreation);
      setHistory(prev => [newCreation, ...prev]);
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
  
  const deleteFromHistory = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
    toast({ title: "Deleted", description: "Item removed from history." });
  };
  
  const handleDownloadFromHistory = (item: CodeCreation) => {
     const extensionMap: { [key: string]: string } = {
      html: 'html',
      css: 'css',
      javascript: 'js',
      python: 'py',
      java: 'java',
      php: 'php',
      sql: 'sql',
      typescript: 'ts',
      go: 'go',
      rust: 'rs',
      kotlin: 'kt',
      swift: 'swift',
    };
    const extension = extensionMap[item.language.toLowerCase()] || 'txt';
    const blob = new Blob([item.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wondr-ai-code-${item.id}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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

      <main className="flex-1 p-4 md:p-6 overflow-y-auto space-y-8">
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
            <GradientCard>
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
          <GradientCard>
            <Card className="bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="font-headline">Result</CardTitle>
              </CardHeader>
              <CardContent>
                <CodeBlock language={generatedCode.language.toLowerCase()} value={generatedCode.code} />
              </CardContent>
              {generatedCode.language.toLowerCase() === 'html' && (
                 <CardFooter>
                    <PreviewDialog code={generatedCode.code} />
                </CardFooter>
              )}
            </Card>
          </GradientCard>
        )}

         {history.length > 0 && (
          <GradientCard>
            <Card className="bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                  <History className="text-primary"/>
                  History
                </CardTitle>
                 <CardDescription>
                  Your previously generated code snippets.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {history.map((item) => (
                   <Card key={item.id} className="bg-muted/50">
                     <CardHeader className="p-4">
                        <CardTitle className="text-base truncate">{item.prompt}</CardTitle>
                        <CardDescription className="text-xs">
                           {item.language} - {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                        </CardDescription>
                     </CardHeader>
                     <CardFooter className="p-4 pt-0 flex justify-end gap-2">
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="outline" size="sm"><Eye className="mr-2 h-4 w-4" /> View</Button>
                            </DialogTrigger>
                             <DialogContent className="max-w-4xl w-full h-[80vh] flex flex-col p-0">
                                <DialogHeader className="p-4 border-b">
                                  <DialogTitle>View Code</DialogTitle>
                                  <DialogClose />
                                </DialogHeader>
                                <div className="flex-1 overflow-auto">
                                    <CodeBlock language={item.language.toLowerCase()} value={item.code} />
                                </div>
                              </DialogContent>
                        </Dialog>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="sm"><Trash2 className="mr-2 h-4 w-4" /> Delete</Button>
                            </AlertDialogTrigger>
                             <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Delete History Item?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. Are you sure you want to delete this snippet?
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => deleteFromHistory(item.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                    Delete
                                </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                     </CardFooter>
                   </Card>
                ))}
              </CardContent>
            </Card>
          </GradientCard>
        )}
      </main>
    </div>
  );
}

    