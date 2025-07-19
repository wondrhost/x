
'use client';

import { useState, useRef, useEffect, FC } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sparkles, User, Send, Bot, Copy, Check } from 'lucide-react';
import { chat, type ChatInput } from '@/ai/flows/chat-flow';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';


interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const CodeBlock: FC<{ language: string; value: string }> = ({ language, value }) => {
  const { toast } = useToast();
  const [hasCopied, setHasCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value).then(() => {
      setHasCopied(true);
      toast({ title: "Copied!", description: "Code has been copied to clipboard."});
      setTimeout(() => setHasCopied(false), 2000);
    });
  };

  return (
    <div className="relative font-sans">
       <div className="flex items-center justify-between bg-zinc-700 px-4 py-1.5 rounded-t-lg">
        <span className="text-xs text-zinc-300">{language || 'code'}</span>
        <Button variant="ghost" size="icon" className="h-6 w-6 text-zinc-300 hover:bg-zinc-600 hover:text-white" onClick={handleCopy}>
          {hasCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span className="sr-only">Copy code</span>
        </Button>
      </div>
      <SyntaxHighlighter language={language} style={vscDarkPlus} customStyle={{ margin: 0, borderRadius: '0 0 0.5rem 0.5rem', padding: '1rem' }}>
        {value}
      </SyntaxHighlighter>
    </div>
  );
};


const MessageContent: FC<{ content: string }> = ({ content }) => {
  const parts = content.split(/(```[\s\S]*?```)/g).filter(Boolean);

  return (
    <div className="text-sm space-y-4">
      {parts.map((part, index) => {
        const match = part.match(/```(\w*)\n([\s\S]*?)```/);
        if (match) {
          const language = match[1] || '';
          const code = match[2] || '';
          return <CodeBlock key={index} language={language} value={code} />;
        }
        // Use whitespace-pre-wrap to preserve newlines and formatting in plain text
        return <p key={index} className="whitespace-pre-wrap">{part}</p>;
      })}
    </div>
  );
};

export default function AiChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load messages from local storage on component mount
    try {
      const savedMessages = localStorage.getItem('wondrAiChatHistory');
      if (savedMessages) {
        setMessages(JSON.parse(savedMessages));
      }
    } catch (error) {
        console.error("Failed to load chat history:", error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not load chat history.',
        });
    }
  }, [toast]);

  useEffect(() => {
    // Save messages to local storage whenever they change
    if(messages.length > 0) {
        try {
            localStorage.setItem('wondrAiChatHistory', JSON.stringify(messages));
        } catch (error) {
             console.error("Failed to save chat history:", error);
        }
    }
  }, [messages]);


  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current?.querySelector('div[data-radix-scroll-area-viewport]');
        if(viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: input }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const chatInput: ChatInput = { question: input };
      const result = await chat(chatInput);
      setMessages([...newMessages, { role: 'assistant', content: result.answer }]);
    } catch (error) {
      console.error('Chat error:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to get a response. Please try again.',
      });
      // On error, remove the user's message that failed
      setMessages(messages);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="flex flex-col h-full w-full bg-background border-0 shadow-none">
       <CardHeader className="p-4 border-b">
        <CardTitle className="flex items-center gap-4">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-headline font-bold">Wondr AI</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full p-4" ref={scrollAreaRef}>
            <div className="space-y-6 max-w-4xl mx-auto">
            {messages.map((message, index) => (
                <div key={index} className={`flex items-start gap-4 ${message.role === 'user' ? 'justify-end' : ''}`}>
                {message.role === 'assistant' && (
                    <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground"><Bot className="h-5 w-5"/></AvatarFallback>
                    </Avatar>
                )}
                <div className={`rounded-lg p-3 max-w-[85%] ${
                    message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'
                    }`}>
                     {message.role === 'assistant' ? <MessageContent content={message.content} /> : <p className="text-sm whitespace-pre-wrap">{message.content}</p> }
                </div>
                {message.role === 'user' && (
                    <Avatar className="h-8 w-8">
                    <AvatarFallback><User className="h-5 w-5"/></AvatarFallback>
                    </Avatar>
                )}
                </div>
            ))}
            {isLoading && (
                <div className="flex items-start gap-4">
                <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground"><Bot className="h-5 w-5"/></AvatarFallback>
                </Avatar>
                <div className="rounded-lg p-3 bg-muted">
                    <p className="text-sm flex items-center gap-2">
                        <span className="animate-pulse">...</span>
                    </p>
                </div>
                </div>
            )}
            </div>
        </ScrollArea>
      </CardContent>

      <div className="p-4 border-t">
        <form onSubmit={handleSubmit} className="flex items-center gap-2 max-w-4xl mx-auto">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything..."
            autoComplete="off"
            disabled={isLoading}
          />
          <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
            <Send className="h-4 w-4" />
            <span className="sr-only">Send</span>
          </Button>
        </form>
      </div>
    </Card>
  );
}
