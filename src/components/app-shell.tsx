
"use client";

import { useEffect, useState, useCallback } from 'react';
import { Image, Video, LayoutGrid, User, Settings, Sparkles } from 'lucide-react';
import ImageGenerator from '@/components/image-generator';
import VideoGenerator from '@/components/video-generator';
import MyCreations from '@/components/my-creations';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-context';
import AccountPage from './account-page';
import SettingsPage from './settings-page';
import { useRouter } from 'next/navigation';
import { Skeleton } from './ui/skeleton';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import AiChat from './ai-chat';

type Tab = 'image' | 'video' | 'creations' | 'settings' | 'account';

const tabs = [
  { id: 'image', label: 'Image', icon: Image },
  { id: 'video', label: 'Video', icon: Video },
  // Placeholder for the center button
  { id: 'chat', label: 'Chat', icon: Sparkles, isCentral: true },
  { id: 'creations', label: 'Creations', icon: LayoutGrid },
  { id: 'account', label: 'Account', icon: User },
];

export default function AppShell() {
  const [activeTab, setActiveTab] = useState<Tab>('image');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { loading } = useAuth();
  const router = useRouter();

  const getTabFromHash = useCallback(() => {
    if (typeof window === 'undefined') return 'image';
    const hash = window.location.hash.substring(1);
    const isValidTab = tabs.some(t => t.id === hash && !t.isCentral);
    return isValidTab ? (hash as Tab) : 'image';
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setActiveTab(getTabFromHash());
    };
    
    handleHashChange();

    window.addEventListener('hashchange', handleHashChange, false);
    return () => {
      window.removeEventListener('hashchange', handleHashChange, false);
    };
  }, [getTabFromHash]);

  const handleTabClick = (tabId: Tab | 'chat') => {
    if (tabId === 'chat') {
        setIsChatOpen(true);
        return;
    }
    setActiveTab(tabId);
    router.replace(`/#${tabId}`, { scroll: false });
  };

  const renderContent = () => {
    if (loading) {
      return (
         <div className="space-y-8">
            <Skeleton className="w-full h-64 rounded-lg" />
            <Skeleton className="w-full h-32 rounded-lg" />
        </div>
      )
    }
    switch (activeTab) {
      case 'image':
        return <ImageGenerator />;
      case 'video':
        return <VideoGenerator />;
      case 'creations':
        return <MyCreations />;
      case 'settings':
        return <SettingsPage />;
      case 'account':
        return <AccountPage />;
      default:
        return <ImageGenerator />;
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <header className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
           <svg width="32" height="32" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="64" cy="64" r="64" fill="url(#paint0_linear_1_2)"/>
                <path d="M101.838 43.9571C101.194 42.7543 99.5398 42.7543 98.8959 43.9571L87.531 64L98.8959 84.0429C99.5398 85.2457 101.194 85.2457 101.838 84.0429L107.516 73.0143C108.16 71.8114 108.16 69.4514 107.516 68.2486L101.838 43.9571Z" fill="white"/>
                <path d="M84.3429 27.6971C85.5457 27.0532 86.2914 26.0232 85.8057 25.1055C85.32 24.1878 84.1171 23.7741 83.1 24.2598L64 34.1143L44.9 24.2598C43.8829 23.7741 42.68 24.1878 42.1943 25.1055C41.7086 26.0232 42.4543 27.0532 43.6571 27.6971L62.2286 38.3429C63.2457 38.8286 64.7543 38.8286 65.7714 38.3429L84.3429 27.6971Z" fill="white"/>
                <path d="M26.1623 84.0429C26.8062 85.2457 28.4606 85.2457 29.1044 84.0429L40.4694 64L29.1044 43.9571C28.4606 42.7543 26.8062 42.7543 26.1623 43.9571L20.4844 54.9857C19.8406 56.1886 19.8406 58.5486 20.4844 59.7514L26.1623 84.0429Z" fill="white"/>
                <path d="M43.6571 100.303C42.4543 100.947 41.7086 101.977 42.1943 102.894C42.68 103.812 43.8829 104.226 44.9 103.74L64 93.8857L83.1 103.74C84.1171 104.226 85.32 103.812 85.8057 102.894C86.2914 101.977 85.5457 100.947 84.3429 100.303L65.7714 89.6571C64.7543 89.1714 63.2457 89.1714 62.2286 89.6571L43.6571 100.303Z" fill="white"/>
                <defs>
                <linearGradient id="paint0_linear_1_2" x1="64" y1="0" x2="64" y2="128" gradientUnits="userSpaceOnUse">
                <stop stopColor="#A855F7"/>
                <stop offset="1" stopColor="#6366F1"/>
                </linearGradient>
                </defs>
            </svg>
            <h1 className="text-xl font-headline font-bold">Wondr AI</h1>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        {renderContent()}
      </main>

      <nav className="border-t relative">
        <div className="flex justify-around items-center p-2">
          {tabs.map((tab) => {
             if (tab.isCentral) {
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick('chat')}
                  className="bg-primary text-primary-foreground rounded-full w-16 h-16 flex items-center justify-center -translate-y-6 shadow-lg shadow-primary/40 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
                  aria-label="Open AI Chat"
                >
                  <tab.icon className="h-8 w-8" />
                </button>
              );
            }
            return (
                <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id as Tab)}
                className={cn(
                    'flex-1 flex flex-col items-center justify-center p-2 rounded-lg transition-colors',
                    activeTab === tab.id ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                )}
                >
                <tab.icon className="h-5 w-5" />
                <span className="text-xs mt-1">{tab.label}</span>
                </button>
            )
          })}
        </div>
      </nav>

        <Sheet open={isChatOpen} onOpenChange={setIsChatOpen}>
            <SheetContent side="bottom" className="h-[90vh] flex flex-col p-0">
                <AiChat />
            </SheetContent>
        </Sheet>
    </div>
  );
}
