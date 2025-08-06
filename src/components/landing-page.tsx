
'use client';

import { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Sparkles, Image as ImageIcon, Video, Bot, ArrowRight } from 'lucide-react';
import Image from 'next/image';

const features = [
  {
    icon: ImageIcon,
    title: 'AI Image Generation',
    description: 'Create stunning, high-resolution images from simple text prompts. Let your imagination run wild.',
  },
  {
    icon: Video,
    title: 'AI Video Creation',
    description: 'Bring your stories to life by generating dynamic video clips from scripts or ideas.',
  },
  {
    icon: Bot,
    title: 'Intelligent AI Chat',
    description: 'Engage in natural conversations, get answers, and brainstorm ideas with our advanced AI assistant.',
  },
];


export default function LandingPage({ authModal }: { authModal: ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
        <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm">
            <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
                <div className="flex items-center gap-2">
                    <motion.div
                    animate={{ scale: [1, 1.05, 1], rotate: [0, 5, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    >
                        <svg width="32" height="32" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="64" cy="64" r="64" fill="url(#paint0_linear_1_2_landing)"/>
                                <path d="M101.838 43.9571C101.194 42.7543 99.5398 42.7543 98.8959 43.9571L87.531 64L98.8959 84.0429C99.5398 85.2457 101.194 85.2457 101.838 84.0429L107.516 73.0143C108.16 71.8114 108.16 69.4514 107.516 68.2486L101.838 43.9571Z" fill="white"/>
                                <path d="M84.3429 27.6971C85.5457 27.0532 86.2914 26.0232 85.8057 25.1055C85.32 24.1878 84.1171 23.7741 83.1 24.2598L64 34.1143L44.9 24.2598C43.8829 23.7741 42.68 24.1878 42.1943 25.1055C41.7086 26.0232 42.4543 27.0532 43.6571 27.6971L62.2286 38.3429C63.2457 38.8286 64.7543 38.8286 65.7714 38.3429L84.3429 27.6971Z" fill="white"/>
                                <path d="M26.1623 84.0429C26.8062 85.2457 28.4606 85.2457 29.1044 84.0429L40.4694 64L29.1044 43.9571C28.4606 42.7543 26.8062 42.7543 26.1623 43.9571L20.4844 54.9857C19.8406 56.1886 19.8406 58.5486 20.4844 59.7514L26.1623 84.0429Z" fill="white"/>
                                <path d="M43.6571 100.303C42.4543 100.947 41.7086 101.977 42.1943 102.894C42.68 103.812 43.8829 104.226 44.9 103.74L64 93.8857L83.1 103.74C84.1171 104.226 85.32 103.812 85.8057 102.894C86.2914 101.977 85.5457 100.947 84.3429 100.303L65.7714 89.6571C64.7543 89.1714 63.2457 89.1714 62.2286 89.6571L43.6571 100.303Z" fill="white"/>
                                <defs>
                                <linearGradient id="paint0_linear_1_2_landing" x1="64" y1="0" x2="64" y2="128" gradientUnits="userSpaceOnUse">
                                <stop stopColor="#A855F7"/>
                                <stop offset="1" stopColor="#6366F1"/>
                                </linearGradient>
                                </defs>
                        </svg>
                    </motion.div>
                    <h1 className="text-xl font-headline font-bold">Wondr AI</h1>
                </div>
                <div className="flex items-center gap-2">
                     {authModal}
                </div>
            </div>
        </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 text-center">
            <div 
                className="absolute inset-0 bg-grid-zinc-800/20 [mask-image:linear-gradient(to_bottom,white_20%,transparent_100%)]">
            </div>
            <div className="container mx-auto px-4 md:px-6 relative">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                >
                    <Sparkles className="mx-auto h-12 w-12 text-primary" />
                    <h1 className="text-4xl md:text-6xl font-bold font-headline mt-6 bg-gradient-to-br from-white to-zinc-400 bg-clip-text text-transparent">
                        Create with the Power of AI
                    </h1>
                    <p className="mt-6 max-w-2xl mx-auto text-lg text-muted-foreground">
                        Wondr AI is your all-in-one platform for generating stunning visuals, dynamic videos, and engaging conversations. Unleash your creativity like never before.
                    </p>
                    <div className="mt-8 flex justify-center gap-4">
                        {authModal}
                    </div>
                </motion.div>
            </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-background">
            <div className="container mx-auto px-4 md:px-6">
                <h2 className="text-3xl font-bold text-center font-headline">Everything You Need to Create</h2>
                <p className="mt-4 text-center text-muted-foreground max-w-xl mx-auto">
                    From generating images and videos to having intelligent conversations, Wondr AI provides all the tools you need in one place.
                </p>
                <div className="mt-12 grid gap-8 md:grid-cols-3">
                    {features.map((feature, index) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.5 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className="p-px rounded-xl bg-gradient-to-br from-primary/20 to-background"
                        >
                            <div className="rounded-xl bg-card/80 backdrop-blur-sm p-6 text-center h-full">
                                <div className="inline-block p-4 bg-primary/10 rounded-full">
                                    <feature.icon className="h-8 w-8 text-primary" />
                                _</div>
                                <h3 className="mt-4 text-xl font-bold font-headline">{feature.title}</h3>
                                <p className="mt-2 text-muted-foreground">{feature.description}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>

        {/* Showcase section */}
         <section className="py-20">
            <div className="container mx-auto px-4 md:px-6">
                <div className="relative rounded-xl overflow-hidden shadow-2xl shadow-primary/20">
                     <Image
                        src="https://placehold.co/1200x600.png"
                        data-ai-hint="futuristic abstract"
                        alt="Wondr AI Showcase"
                        width={1200}
                        height={600}
                        className="w-full"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                    <div className="absolute bottom-0 left-0 p-8 md:p-12 text-white">
                        <h2 className="text-3xl md:text-4xl font-bold font-headline">See Wondr AI in Action</h2>
                        <p className="mt-4 max-w-lg text-lg">Explore what's possible and get inspired by creations from our community.</p>
                    </div>
                </div>
            </div>
        </section>

      </main>

       <footer className="border-t">
            <div className="container mx-auto flex flex-col md:flex-row items-center justify-between p-6 gap-4">
                <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} Wondr AI. All rights reserved.</p>
                <div className="flex gap-4">
                     {authModal}
                </div>
            </div>
       </footer>

    </div>
  );
}
