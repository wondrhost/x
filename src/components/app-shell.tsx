"use client";

import { useState } from 'react';
import { Image, Video, LayoutGrid, Settings as SettingsIcon } from 'lucide-react';
import ImageGenerator from '@/components/image-generator';
import VideoGenerator from '@/components/video-generator';
import MyCreations from '@/components/my-creations';
import Settings from '@/components/settings';
import { cn } from '@/lib/utils';

type Tab = 'image' | 'video' | 'creations' | 'settings';

const tabs = [
  { id: 'image', label: 'Image', icon: Image },
  { id: 'video', label: 'Video', icon: Video },
  { id: 'creations', label: 'Creations', icon: LayoutGrid },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

export default function AppShell() {
  const [activeTab, setActiveTab] = useState<Tab>('image');

  const renderContent = () => {
    switch (activeTab) {
      case 'image':
        return <ImageGenerator />;
      case 'video':
        return <VideoGenerator />;
      case 'creations':
        return <MyCreations />;
      case 'settings':
        return <Settings />;
      default:
        return <ImageGenerator />;
    }
  };

  return (
    <div className="bg-background text-foreground min-h-screen font-body">
      <div className="max-w-md mx-auto h-screen flex flex-col bg-background shadow-2xl shadow-primary/20">
        <header className="p-4 flex items-center justify-center border-b border-border">
          <h1 className="text-2xl font-headline font-bold text-primary">GeminiVision</h1>
        </header>
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          {renderContent()}
        </main>
        
        <footer className="sticky bottom-0 left-0 right-0 w-full border-t border-border bg-background/80 backdrop-blur-sm">
          <nav className="flex justify-around items-center p-2 max-w-md mx-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={cn(
                  'flex flex-col items-center justify-center p-2 rounded-lg transition-colors duration-300 w-20',
                  activeTab === tab.id ? 'text-accent' : 'text-muted-foreground hover:text-foreground'
                )}
                aria-current={activeTab === tab.id ? 'page' : undefined}
              >
                <tab.icon className="h-6 w-6 mb-1" />
                <span className="text-xs font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>
          <p className="text-center text-xs text-muted-foreground pb-2">Made by wondrkart (Priyanshu)</p>
        </footer>
      </div>
    </div>
  );
}
