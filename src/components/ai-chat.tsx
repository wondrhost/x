
'use client';

import { useState, useRef, useEffect, FC } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sparkles, User, Send, Bot, Copy, Check, Plus, MessageSquare, Trash2, PanelLeft, ShieldCheck, Paperclip, X, Mic, Volume2, LoaderCircle, MessageCircle, MicVocal, ChevronDown } from 'lucide-react';
import { chat, type ChatInput } from '@/ai/flows/chat-flow';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { cn } from '@/lib/utils';
import { Checkbox } from "@/components/ui/checkbox"
import Image from 'next/image';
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
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface Message {
  role: 'user' | 'assistant';
  content: string;
  image?: string;
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
}

type ChatMode = 'chat' | 'assistant';
type ModelVersion = 'gemini-2.0-flash' | 'gemini-1.5-pro-latest';

const WelcomeGate: FC<{ onAccept: () => void }> = ({ onAccept }) => {
  const [isChecked, setIsChecked] = useState(false);

  return (
     <div className="flex flex-col h-full items-center justify-center text-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="flex items-center justify-center gap-2 font-headline">
              <ShieldCheck className="text-primary" />
              Welcome to Wondr AI
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="font-bold text-lg">Wondr AI Is Free For a Limited Time</p>
            <div className="flex items-center space-x-2 justify-center">
              <Checkbox id="terms" checked={isChecked} onCheckedChange={(checked) => setIsChecked(checked as boolean)} />
              <label
                htmlFor="terms"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                I agree to the Terms and Conditions
              </label>
            </div>
             <Button onClick={onAccept} disabled={!isChecked} className="w-full">
                Continue
            </Button>
          </CardContent>
        </Card>
      </div>
  );
};

const ModeSelectionGate: FC<{ onSelectMode: (mode: ChatMode) => void }> = ({ onSelectMode }) => {
  return (
    <div className="flex flex-col h-full items-center justify-center text-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle className="font-headline">Choose Your Experience</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button variant="outline" className="h-auto p-6 flex flex-col gap-2" onClick={() => onSelectMode('chat')}>
            <MessageCircle className="h-8 w-8 text-primary" />
            <span className="font-bold">Go With Chat</span>
            <span className="text-xs text-muted-foreground">Classic text-based interaction.</span>
          </Button>
          <Button variant="outline" className="h-auto p-6 flex flex-col gap-2" onClick={() => onSelectMode('assistant')}>
            <MicVocal className="h-8 w-8 text-primary" />
            <span className="font-bold">Go With AI Assistant</span>
            <span className="text-xs text-muted-foreground">Real-time voice conversation.</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};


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

const MessageContent: FC<{ content: string; image?: string }> = ({ content, image }) => {
  const parts = content.split(/(```[\s\S]*?```)/g).filter(Boolean);

  return (
    <div className="text-sm space-y-4 w-full">
      {image && (
         <Image src={image} alt="User upload" width={300} height={300} className="rounded-lg mb-2" />
      )}
      {parts.map((part, index) => {
        const match = part.match(/```(\w*)\n([\s\S]*?)```/);
        if (match) {
          const language = match[1] || '';
          const code = match[2] || '';
          return <CodeBlock key={index} language={language} value={code} />;
        }
        return <p key={index} className="whitespace-pre-wrap text-left">{part}</p>;
      })}
    </div>
  );
};

const ChatSidebar: FC<{
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  isOpen: boolean;
}> = ({ conversations, activeConversationId, onSelectConversation, onNewConversation, onDeleteConversation, isOpen }) => (
    <div className={cn(
      "h-full flex-col bg-muted/50 p-2 border-r transition-all duration-300 ease-in-out",
      isOpen ? 'flex w-full md:w-64' : 'hidden'
    )}>
      <Button onClick={onNewConversation} className="w-full mb-2">
        <Plus className="mr-2 h-4 w-4" /> New Chat
      </Button>
      <ScrollArea className="flex-1">
        <div className="space-y-1">
          {conversations.map(convo => (
            <div key={convo.id} className="group relative">
               <Button
                variant={activeConversationId === convo.id ? 'secondary' : 'ghost'}
                className="w-full justify-start pr-8"
                onClick={() => onSelectConversation(convo.id)}
              >
                <MessageSquare className="mr-2 h-4 w-4" />
                <span className="truncate">{convo.title}</span>
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                   <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 opacity-0 group-hover:opacity-100">
                      <Trash2 className="h-4 w-4 text-destructive/70" />
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Chat?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this conversation? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onDeleteConversation(convo.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
              </AlertDialog>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
);


export default function AiChat() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [chatMode, setChatMode] = useState<ChatMode | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [modelVersion, setModelVersion] = useState<ModelVersion>('gemini-2.0-flash');
  
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [generatingAudioId, setGeneratingAudioId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    try {
      const accepted = localStorage.getItem('wondrAiChatTermsAccepted') === 'true';
      setTermsAccepted(accepted);
      
      if (accepted) {
        const savedConvos = localStorage.getItem('wondrAiConversations');
        const convos: Conversation[] = savedConvos ? JSON.parse(savedConvos) : [];
        setConversations(convos);
        if (convos.length > 0) {
          setActiveConversationId(convos[0].id);
        } else {
          startNewConversation();
        }
      }
    } catch (error) {
        console.error("Failed to load conversations or settings:", error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not load chat history.',
        });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast, termsAccepted]);
  
  const handleToggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        toast({ variant: 'destructive', title: 'Not Supported', description: 'Speech recognition is not supported in your browser.' });
        return;
      }
      
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0])
          .map(result => result.transcript)
          .join('');
        setInput(transcript);
        if(event.results[0].isFinal) {
           handleSubmit(new Event('submit') as unknown as React.FormEvent);
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
    }
  };

  const handlePlayAudio = async (text: string, messageId: string) => {
    if (playingAudioId === messageId) {
      audioRef.current?.pause();
      setPlayingAudioId(null);
      return;
    }

    setGeneratingAudioId(messageId);
    try {
      const { audioDataUri } = await textToSpeech(text);
      if (audioRef.current) {
        audioRef.current.src = audioDataUri;
        audioRef.current.play();
        setPlayingAudioId(messageId);
        audioRef.current.onended = () => setPlayingAudioId(null);
      }
    } catch (error) {
      console.error('TTS error:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate audio.',
      });
    } finally {
      setGeneratingAudioId(null);
    }
  };

  const playAiResponse = async (text: string) => {
    if (chatMode !== 'assistant') return;

    // Don't play if the response is just code.
    if (text.trim().startsWith('```')) {
        return;
    }
    setIsSpeaking(true);
    try {
      const { audioDataUri } = await textToSpeech(text);
      if (audioRef.current) {
        audioRef.current.src = audioDataUri;
        audioRef.current.play();
        audioRef.current.onended = () => setIsSpeaking(false);
      }
    } catch (error) {
      console.error('TTS error:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate audio for AI response.',
      });
      setIsSpeaking(false);
    }
  };

  const activeConversation = conversations.find(c => c.id === activeConversationId);
  const messages = activeConversation?.messages || [];

  const handleCopyMessage = (content: string, messageId: string) => {
    navigator.clipboard.writeText(content).then(() => {
      setCopiedMessageId(messageId);
      toast({ title: "Copied!", description: "AI response copied to clipboard." });
      setTimeout(() => setCopiedMessageId(null), 2000);
    });
  };

  const scrollToBottom = (behavior: ScrollBehavior = 'auto') => {
    setTimeout(() => {
        if(scrollAreaRef.current) {
            const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
            if(viewport) {
                viewport.scrollTo({ top: viewport.scrollHeight, behavior });
            }
        }
    }, 0);
  };


  useEffect(() => {
    if(conversations.length > 0) {
        try {
            localStorage.setItem('wondrAiConversations', JSON.stringify(conversations));
        } catch (error) {
             console.error("Failed to save conversations:", error);
        }
    }
  }, [conversations]);

  useEffect(() => {
    if(messages.length > 0) {
        scrollToBottom('smooth');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, activeConversationId]);
  
  const startNewConversation = () => {
    const newId = `convo-${Date.now()}`;
    const newConversation: Conversation = {
      id: newId,
      title: "New Chat",
      messages: []
    };
    setConversations(prev => [newConversation, ...prev]);
    setActiveConversationId(newId);
    setChatMode(null); // Reset chat mode for new conversation
  };
  
  const deleteConversation = (id: string) => {
    const updatedConvos = conversations.filter(c => c.id !== id);
    setConversations(updatedConvos);

    if (activeConversationId === id) {
        setActiveConversationId(updatedConvos.length > 0 ? updatedConvos[0].id : null);
        if (updatedConvos.length === 0) {
            startNewConversation();
        }
    }
    
    if (updatedConvos.length === 0) {
       localStorage.removeItem('wondrAiConversations');
    } else {
       localStorage.setItem('wondrAiConversations', JSON.stringify(updatedConvos));
    }
    
    toast({ title: "Chat Deleted", description: "The conversation has been removed." });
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


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !uploadedImage) || isLoading || isSpeaking || !activeConversationId) return;

    const userMessage: Message = { role: 'user', content: input, image: uploadedImage || undefined };
    
    const updatedConversations = conversations.map(convo => {
        if (convo.id === activeConversationId) {
            const isFirstMessage = convo.messages.length === 0;
            return {
                ...convo,
                title: isFirstMessage ? (input.substring(0, 30) || "Image chat") : convo.title,
                messages: [...convo.messages, userMessage]
            };
        }
        return convo;
    });

    setConversations(updatedConversations);
    setInput('');
    setUploadedImage(null);
    if(fileInputRef.current) fileInputRef.current.value = '';
    setIsLoading(true);

    try {
      const chatInput: ChatInput = { 
          question: input, 
          photoDataUri: uploadedImage || undefined,
          model: modelVersion
      };
      const result = await chat(chatInput);
      
      const assistantMessage: Message = { role: 'assistant', content: result.answer };
      
       setConversations(currentConvos => currentConvos.map(convo => {
         if (convo.id === activeConversationId) {
            return { ...convo, messages: [...convo.messages, assistantMessage] };
         }
         return convo;
       }));
       
       playAiResponse(result.answer);

    } catch (error) {
      console.error('Chat error:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to get a response. Please try again.',
      });
      // Revert on error
      setConversations(currentConvos => currentConvos.map(convo => {
         if (convo.id === activeConversationId) {
            return { ...convo, messages: convo.messages.slice(0, -1) };
         }
         return convo;
       }));
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleAcceptTerms = () => {
    try {
      localStorage.setItem('wondrAiChatTermsAccepted', 'true');
      setTermsAccepted(true);
    } catch (error) {
      console.error("Failed to save terms acceptance:", error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not save your preference. Please try again.',
      });
    }
  };

  const handleSelectMode = (mode: ChatMode) => {
    setChatMode(mode);
  };

  if (!termsAccepted) {
    return <WelcomeGate onAccept={handleAcceptTerms} />;
  }
  
  const currentConvoIsEmpty = activeConversation?.messages.length === 0;

  if (!chatMode && currentConvoIsEmpty) {
    return <ModeSelectionGate onSelectMode={handleSelectMode} />;
  }

  const modelDisplayNames: Record<ModelVersion, string> = {
    'gemini-2.0-flash': 'WI 1.0 (Flash)',
    'gemini-1.5-pro-latest': 'WI 1.5 (Pro)',
  };

  return (
    <div className="flex h-full w-full bg-background">
      <audio ref={audioRef} className="hidden" />
      <ChatSidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onNewConversation={startNewConversation}
        onDeleteConversation={deleteConversation}
        isOpen={isSidebarOpen}
      />
      <div className="flex-1 flex flex-col h-full">
        <Card className="flex flex-col h-full w-full bg-background border-0 shadow-none rounded-none">
           <CardHeader className="p-4 border-b">
            <CardTitle className="flex items-center gap-4">
                <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                    <PanelLeft className="h-5 w-5" />
                </Button>
                 <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-2 px-2">
                       <Sparkles className="h-6 w-6 text-primary" />
                       <span className="text-xl font-headline font-bold">Wondr AI</span>
                       <Badge variant="secondary">{modelDisplayNames[modelVersion]}</Badge>
                       <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-60">
                    <DropdownMenuLabel>Select a model</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuRadioGroup value={modelVersion} onValueChange={(val) => setModelVersion(val as ModelVersion)}>
                      <DropdownMenuRadioItem value="gemini-2.0-flash">WI 1.0 (Flash)</DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="gemini-1.5-pro-latest">WI 1.5 (Pro)</DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
            </CardTitle>
          </CardHeader>
    
          <CardContent className="flex-1 p-0 overflow-y-auto">
             <ScrollArea className="h-full" ref={scrollAreaRef}>
                <div className="space-y-6 max-w-4xl mx-auto p-4">
                  {messages.length === 0 && !isLoading && (
                    <div className="text-center text-muted-foreground py-10">
                      <p>Start a conversation with Wondr AI.</p>
                      <p>Ask anything, from coding questions to creative ideas.</p>
                    </div>
                  )}
                  {messages.map((message, index) => {
                    const messageId = `${activeConversationId}-msg-${index}`;
                    const isAiMessage = message.role === 'assistant';
                    const hasCode = message.content.includes('```');
                    return (
                        <div key={messageId} className={`flex items-start gap-4 ${isAiMessage ? 'justify-start' : 'justify-end'}`}>
                        {isAiMessage && (
                            <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary text-primary-foreground"><Bot className="h-5 w-5"/></AvatarFallback>
                            </Avatar>
                        )}
                        <div className={cn("group rounded-lg p-3 max-w-[85%] relative flex w-full", isAiMessage ? 'bg-muted' : 'bg-primary text-primary-foreground')}>
                             <MessageContent content={message.content} image={message.image} />
                        </div>
                        {isAiMessage && (
                          <div className="self-center flex flex-col gap-1">
                            {!hasCode && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => handleCopyMessage(message.content, messageId)}
                              >
                                {copiedMessageId === messageId ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4 text-muted-foreground" />}
                                <span className="sr-only">Copy message</span>
                              </Button>
                            )}
                             <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => handlePlayAudio(message.content, messageId)}
                                disabled={generatingAudioId === messageId}
                              >
                                {generatingAudioId === messageId ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Volume2 className={`h-4 w-4 ${playingAudioId === messageId ? 'text-primary' : 'text-muted-foreground'}`} />}
                                <span className="sr-only">Play audio</span>
                              </Button>
                          </div>
                        )}
                        {!isAiMessage && (
                            <Avatar className="h-8 w-8">
                            <AvatarFallback><User className="h-5 w-5"/></AvatarFallback>
                            </Avatar>
                        )}
                        </div>
                    );
                })}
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
            {uploadedImage && (
              <div className="relative w-24 h-24 mb-2">
                <Image src={uploadedImage} alt="Preview" layout="fill" objectFit="cover" className="rounded-lg"/>
                <Button 
                  size="icon" 
                  variant="destructive" 
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                  onClick={() => {
                      setUploadedImage(null);
                      if(fileInputRef.current) fileInputRef.current.value = '';
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
            <form onSubmit={handleSubmit} className="flex items-center gap-2 max-w-4xl mx-auto">
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
              <Button type="button" size="icon" variant="ghost" onClick={() => fileInputRef.current?.click()} disabled={isLoading || isSpeaking}>
                  <Paperclip className="h-4 w-4" />
                  <span className="sr-only">Attach image</span>
              </Button>
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isSpeaking ? 'AI is speaking...' : 'Ask anything...'}
                autoComplete="off"
                disabled={isLoading || !activeConversationId || isSpeaking}
              />
               <Button type="button" size="icon" variant={isListening ? 'destructive' : 'ghost'} onClick={handleToggleListening} disabled={isLoading || isSpeaking}>
                  <Mic className="h-4 w-4" />
                  <span className="sr-only">Use microphone</span>
              </Button>
              <Button type="submit" size="icon" disabled={isLoading || isSpeaking || (!input.trim() && !uploadedImage) || !activeConversationId}>
                <Send className="h-4 w-4" />
                <span className="sr-only">Send</span>
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
