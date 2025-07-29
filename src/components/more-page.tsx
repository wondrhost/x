
'use client';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { GradientCard } from './gradient-card';
import { ShoppingBag, BrainCircuit, Heart, ChevronRight, Eraser, AudioLines, Languages, Code2, PencilLine } from 'lucide-react';

type TabId = 'prompts' | 'donate' | 'background-remover' | 'text-to-speech' | 'translate-text' | 'code-generator' | 'ai-writer';

const menuItems: { id: TabId; title: string; description: string; icon: React.ElementType; color: string }[] = [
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
];

interface MorePageProps {
  onNavigate: (tabId: TabId) => void;
}

export default function MorePage({ onNavigate }: MorePageProps) {

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-headline font-bold text-center">More Options</h2>
      <div className="space-y-4">
        {menuItems.map((item) => (
          <GradientCard key={item.id}>
            <Card 
              className="bg-card/80 backdrop-blur-sm hover:bg-muted/50 cursor-pointer"
              onClick={() => onNavigate(item.id)}
            >
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-2 bg-muted rounded-lg ${item.color}`}>
                     <item.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-headline">{item.title}</CardTitle>
                    <CardDescription>{item.description}</CardDescription>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </CardContent>
            </Card>
          </GradientCard>
        ))}
      </div>
    </div>
  );
}
