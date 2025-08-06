
"use client";

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Image, Video, LayoutGrid, Settings, Sparkles, MoreHorizontal, Scissors, User, LogOut, Diamond } from 'lucide-react';
import ImageGenerator from '@/components/image-generator';
import VideoGenerator from '@/components/video-generator';
import MyCreations from '@/components/my-creations';
import { cn } from '@/lib/utils';
import SettingsPage from './settings-page';
import { useRouter } from 'next/navigation';
import { Skeleton } from './ui/skeleton';
import AiChat from './ai-chat';
import MorePage from './more-page';
import EmbeddedPage from './embedded-page';
import { Button } from './ui/button';
import WelcomePopup from './welcome-popup';
import FollowGatePopup from './follow-gate-popup';
import TextToSpeechGenerator from './text-to-speech-generator';
import TranslateTextGenerator from './translate-text-generator';
import CodeGenerator from './code-generator';
import AiWriter from './ai-writer';
import PhotoVideoEditor from './photo-video-editor';
import { useAuth } from '@/hooks/use-auth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useCredits } from '@/hooks/use-credits';
import BuyCreditsPage from './buy-credits-page';


type Tab = 'image' | 'video' | 'chat' | 'creations' | 'settings' | 'more' | 'prompts' | 'donate' | 'background-remover' | 'text-to-speech' | 'translate-text' | 'code-generator' | 'ai-writer' | 'ai-website-builder' | 'photo-video-editor' | 'buy-credits';

const tabs = [
  { id: 'image', label: 'Image', icon: Image },
  { id: 'video', label: 'Video', icon: Video },
  { id: 'creations', label: 'Creations', icon: LayoutGrid },
  { id: 'more', label: 'More', icon: MoreHorizontal },
];

const chatTab = { id: 'chat', label: 'Chat', icon: Sparkles };

const mainTabs = [...tabs.slice(0, 2), chatTab, ...tabs.slice(2)];

export default function AppShell() {
  const [activeTab, setActiveTab] = useState<Tab>('image');
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const [showWelcome, setShowWelcome] = useState(false);
  const [showFollowGate, setShowFollowGate] = useState(false);
  const { user, signOut } = useAuth();
  const { credits, loading: creditsLoading } = useCredits();

  useEffect(() => {
    try {
      const followed = localStorage.getItem('wondrAiFollowed') === 'true';
      if (!followed) {
        setShowFollowGate(true);
      } else {
        const welcomeShown = localStorage.getItem('wondrAiWelcomeShown');
        if (!welcomeShown) {
          setShowWelcome(true);
        }
      }
    } catch (error) {
      console.error("Could not read from localStorage", error);
       // Fallback for environments where localStorage is disabled
      setShowFollowGate(true);
    }
    setLoading(false);
  }, []);

  const handleFollowGateClose = () => {
    try {
      localStorage.setItem('wondrAiFollowed', 'true');
    } catch (error) {
      console.error("Could not write to localStorage", error);
    }
    setShowFollowGate(false);

    // Show welcome popup immediately after follow gate is closed for the first time
    const welcomeShown = localStorage.getItem('wondrAiWelcomeShown');
    if (!welcomeShown) {
      setShowWelcome(true);
    }
  };


  const handleWelcomeClose = () => {
    try {
      localStorage.setItem('wondrAiWelcomeShown', 'true');
    } catch (error) {
      console.error("Could not write to localStorage", error);
    }
    setShowWelcome(false);
  };

  const getTabFromHash = useCallback((): Tab => {
    if (typeof window === 'undefined') return 'image';
    const hash = window.location.hash.substring(1);
    const allTabs: Tab[] = ['image', 'video', 'chat', 'creations', 'settings', 'more', 'prompts', 'donate', 'background-remover', 'text-to-speech', 'translate-text', 'code-generator', 'ai-writer', 'ai-website-builder', 'photo-video-editor', 'buy-credits'];
    const isValidTab = allTabs.some(t => t === hash);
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

  const handleTabClick = (tabId: Tab) => {
    setActiveTab(tabId);
    router.replace(`/#${tabId}`, { scroll: false });
  };

  const renderContent = () => {
    if (loading || showFollowGate) {
      return (
         <div className="space-y-8 p-4 md:p-6">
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
      case 'chat':
        return <AiChat />;
      case 'creations':
        return <div className="p-4 md:p-6"><MyCreations /></div>;
      case 'settings':
        return <div className="p-4 md:p-6"><SettingsPage onNavigate={handleTabClick} /></div>;
      case 'more':
        return <div className="p-4 md:p-6"><MorePage onNavigate={handleTabClick} /></div>;
      case 'buy-credits':
        return <BuyCreditsPage onBack={() => handleTabClick('settings')} />;
      case 'text-to-speech':
        return <TextToSpeechGenerator onBack={() => handleTabClick('more')} />;
      case 'translate-text':
        return <TranslateTextGenerator onBack={() => handleTabClick('more')} />;
      case 'code-generator':
        return <CodeGenerator onBack={() => handleTabClick('more')} />;
      case 'ai-writer':
        return <AiWriter onBack={() => handleTabClick('more')} />;
      case 'photo-video-editor':
        return <PhotoVideoEditor onBack={() => handleTabClick('more')} />;
      case 'prompts':
        return <EmbeddedPage url="https://prompt.wondrhost.xyz" title="AI Prompts" onBack={() => handleTabClick('more')} />;
      case 'donate':
        return <EmbeddedPage url="https://razorpay.me/@wondrkart" title="Donate" onBack={() => handleTabClick('more')} />;
      case 'background-remover':
        return <EmbeddedPage url="https://studio--wonder-bg-eraser.us-central1.hosted.app/" title="Background Remover" onBack={() => handleTabClick('more')} />;
      case 'ai-website-builder':
        return <EmbeddedPage url="https://wondr-website-builder.us-central1.hosted.app/" title="AI Website Builder" onBack={() => handleTabClick('more')} />;
      default:
        return <ImageGenerator />;
    }
  };

  const isMainView = mainTabs.some(tab => tab.id === activeTab);
  const showHeader = activeTab !== 'chat' && !['prompts', 'donate', 'background-remover', 'text-to-speech', 'translate-text', 'code-generator', 'ai-writer', 'ai-website-builder', 'photo-video-editor', 'buy-credits'].includes(activeTab);
  const showNav = !['prompts', 'donate', 'background-remover', 'text-to-speech', 'translate-text', 'code-generator', 'ai-writer', 'ai-website-builder', 'photo-video-editor', 'buy-credits'].includes(activeTab) && !showFollowGate;


  return (
    <div className="flex flex-col h-screen bg-background">
      <FollowGatePopup isOpen={showFollowGate} onClose={handleFollowGateClose} />
      <WelcomePopup isOpen={showWelcome && !showFollowGate} onClose={handleWelcomeClose} />
      {showHeader && (
        <header className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-2">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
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
            </motion.div>
                <h1 className="text-xl font-headline font-bold">Wondr AI</h1>
            </div>
            <div className="flex items-center gap-2">
                 {user && (
                    <Button variant="outline" size="sm" onClick={() => handleTabClick('buy-credits')}>
                        <Diamond className="mr-2 h-4 w-4 text-yellow-400" />
                        {creditsLoading ? <Skeleton className="w-8 h-4" /> : credits}
                    </Button>
                 )}
                {user && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                        <Avatar className="h-8 w-8">
                           <AvatarImage src={user.photoURL || undefined} alt={user.displayName || user.email || 'User'} />
                          <AvatarFallback>
                            <User />
                          </AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end" forceMount>
                      <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none">{user.displayName || 'User'}</p>
                          <p className="text-xs leading-none text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleTabClick('settings')}>
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Settings</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={signOut}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Log out</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
                 {activeTab === 'more' && (
                    <Button variant="ghost" size="icon" onClick={() => handleTabClick('settings')}>
                        <Settings />
                    </Button>
                )}
            </div>
        </header>
      )}

      <main className="flex-1 overflow-y-auto min-h-0">
        {renderContent()}
      </main>

      {showNav && (
        <nav className="border-t">
          <div className="flex justify-around items-center p-2">
            {mainTabs.map((tab) => {
              const isChat = tab.id === 'chat';
              if (isChat) {
                return (
                  <motion.button
                    key={tab.id}
                    onClick={() => handleTabClick(tab.id as Tab)}
                    className={cn(
                      'relative flex-1 flex flex-col items-center justify-center p-2 rounded-lg transition-colors gap-1',
                      activeTab === tab.id ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                    )}
                    animate={{ scale: activeTab === tab.id ? 1.1 : 1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <motion.div
                       className="w-14 h-14 rounded-full bg-primary flex items-center justify-center -mt-8 shadow-lg shadow-primary/30"
                       animate={{ scale: activeTab === tab.id ? [1, 1.05, 1] : 1 }}
                       transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <tab.icon className="h-7 w-7 text-primary-foreground" />
                    </motion.div>
                    <span className="text-xs mt-1">{tab.label}</span>
                  </motion.button>
                );
              }
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id as Tab)}
                  className={cn(
                    'flex-1 flex flex-col items-center justify-center p-2 rounded-lg transition-colors gap-1',
                    activeTab === tab.id ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <tab.icon className="h-5 w-5" />
                  <span className="text-xs">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
