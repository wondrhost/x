
'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { GradientCard } from './gradient-card';
import { ShoppingBag, BrainCircuit, Heart, ChevronRight, Eraser, AudioLines, Languages, Code2, PencilLine, Search, Globe, Scissors } from 'lucide-react';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { cn } from '@/lib/utils';

type TabId = 'prompts' | 'donate' | 'background-remover' | 'text-to-speech' | 'translate-text' | 'code-generator' | 'ai-writer' | 'ai-website-builder' | 'photo-video-editor';

const menuItems: { id: TabId; title: string; description: string; icon: React.ElementType; color: string; badge?: string }[] = [
  {
    id: 'photo-video-editor',
    title: 'Photo & Video Editor',
    description: 'Advanced tools to edit photo & video',
    icon: Scissors,
    color: 'text-red-500',
  },
  {
    id: 'prompts',
    title: 'AI Prompts',
    description: 'Get inspiration for your next creation',
    icon: BrainCircuit,
    color: 'text-blue-500',
  },
  {
    id: 'donate',
    title: 'Donate',
    description: 'Support our work',
    icon: Heart,
    color: 'text-pink-500',
  },
  {
    id: 'background-remover',
    title: 'BG Remover',
    description: 'Erase image backgrounds',
    icon: Eraser,
    color: 'text-orange-500',
  },
  {
    id: 'text-to-speech',
    title: 'Text to Speech',
    description: 'Convert text into audio',
    icon: AudioLines,
    color: 'text-purple-500',
  },
   {
    id: 'translate-text',
    title: 'Translate Text',
    description: 'Translate text between languages',
    icon: Languages,
    color: 'text-teal-500',
  },
  {
    id: 'code-generator',
    title: 'Coding AI',
    description: 'Generate code in any language',
    icon: Code2,
    color: 'text-indigo-500',
  },
   {
    id: 'ai-writer',
    title: 'AI Writer',
    description: 'Ad copy, blogs & marketing content',
    icon: PencilLine,
    color: 'text-green-500',
  },
  {
    id: 'ai-website-builder',
    title: 'AI Website Builder',
    description: 'Instantly creating business websites with AI.',
    icon: Globe,
    color: 'text-cyan-500',
    badge: 'Coming Soon',
  },
];

interface MorePageProps {
  onNavigate: (tabId: TabId) => void;
}

export default function MorePage({ onNavigate }: MorePageProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMenuItems = menuItems.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-headline font-bold">More Options</h2>
         <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
                placeholder="Search tools..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
        </div>
      </div>
      <div className="space-y-4">
        {filteredMenuItems.map((item) => {
          const isComingSoon = item.badge === 'Coming Soon';
          return (
          <GradientCard key={item.id}>
            <div 
              className={cn(
                  "bg-card/80 backdrop-blur-sm rounded-xl",
                  isComingSoon 
                    ? "cursor-not-allowed"
                    : "hover:bg-muted/50 cursor-pointer"
              )}
              onClick={() => !isComingSoon && onNavigate(item.id)}
            >
              <CardContent className={cn("p-4 flex items-center justify-between", isComingSoon && "opacity-50")}>
                <div className="flex items-center gap-4">
                  <div className={`p-2 bg-muted rounded-lg ${item.color}`}>
                     <item.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg font-headline">{item.title}</CardTitle>
                      {item.badge && <Badge variant="outline">{item.badge}</Badge>}
                    </div>
                    <CardDescription>{item.description}</CardDescription>
                  </div>
                </div>
                {!isComingSoon && <ChevronRight className="h-5 w-5 text-muted-foreground" />}
              </CardContent>
            </div>
          </GradientCard>
        )})}
         {filteredMenuItems.length === 0 && (
            <p className="text-center text-muted-foreground">No tools found for &quot;{searchQuery}&quot;</p>
         )}
      </div>
    </div>
  );
}
