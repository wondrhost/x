
"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles, Wand2, Clapperboard, Palette, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/auth-context';

const featureVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.2,
      duration: 0.5,
      ease: "easeOut",
    },
  }),
};

const features = [
  {
    icon: Wand2,
    title: 'Instant Image Generation',
    description: 'Transform your text prompts into stunning, high-resolution images in seconds. Your imagination is the only limit.',
  },
  {
    icon: Clapperboard,
    title: 'AI-Powered Video (Soon)',
    description: 'Bring your stories to life. Generate short video clips from text, with seamless transitions and dynamic scenes on the horizon.',
  },
  {
    icon: Palette,
    title: 'Multiple Creative Styles',
    description: 'Choose from a variety of artistic styles like photorealistic, anime, cyberpunk, and more to match your creative vision.',
  },
];

const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
    </svg>
);

const TelegramIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="m22 2-7 20-4-9-9-4Z"></path><path d="M22 2 11 13"></path>
    </svg>
);

const YoutubeIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10C2.5 4.64 4.86 2 8.5 2h7c3.64 0 6 2.64 6 5v10c0 2.36-2.36 5-6 5h-7c-3.64 0-6-2.64-6-5Z"></path>
        <path d="m10 15 5-3-5-3z"></path>
    </svg>
);


function LandingPageContent() {
  const { user } = useAuth();
  return (
    <div className="dark bg-background text-foreground min-h-screen flex flex-col font-body overflow-x-hidden">
      <header className="p-4 flex items-center justify-between border-b border-border/50 sticky top-0 bg-background/80 backdrop-blur-sm z-50">
        <div className="flex items-center gap-2">
          <Sparkles className="text-primary h-6 w-6" />
          <h1 className="text-2xl font-headline font-bold text-primary">Wondr Ai</h1>
        </div>
        <div className="flex items-center gap-2">
           <Button asChild variant="ghost">
              <Link href="/generate">Get Started</Link>
            </Button>
            <Button asChild variant="default" size="sm">
              <Link href="/account">
                <User className="mr-2 h-4 w-4" />
                {user ? 'My Account' : 'Login'}
              </Link>
            </Button>
        </div>
      </header>

      <main className="flex-1">
        <section className="container mx-auto px-4 py-20 md:py-32 text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-3xl mx-auto"
          >
            <h2 className="text-4xl md:text-6xl font-headline font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary">
              Unleash Your Creativity with AI
            </h2>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground">
              Generate stunning images and videos from simple text prompts. Wondr Ai brings your ideas to life with the power of generative AI. Effortless, fast, and incredibly creative.
            </p>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.5, ease: "easeOut" }}
              className="mt-10"
            >
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground group">
                <Link href="/generate">
                  Start Creating Now <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </motion.div>
          </motion.div>
        </section>

        <section id="features" className="py-20 md:py-32 bg-background">
            <div className="container mx-auto px-4">
                <h3 className="text-3xl md:text-4xl font-headline font-bold text-center mb-12">Features</h3>
                <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    {features.map((feature, i) => (
                        <motion.div
                            key={feature.title}
                            custom={i}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.5 }}
                            variants={featureVariants}
                        >
                            <Card className="bg-card/50 h-full text-center border-border/50 hover:border-primary/50 hover:shadow-primary/20 hover:shadow-lg transition-all duration-300">
                                <CardHeader>
                                    <div className="mx-auto bg-primary/20 text-primary p-3 rounded-full w-fit">
                                        <feature.icon className="h-8 w-8" />
                                    </div>
                                    <CardTitle className="font-headline pt-4">{feature.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground">{feature.description}</p>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
      </main>

       <footer className="p-6 border-t border-border/50">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center text-center md:text-left">
            <p className="text-sm text-muted-foreground mb-4 md:mb-0">
                Made by wondrkart (Priyanshu)
            </p>
            <div className="flex items-center space-x-4">
                <Link href="https://Instagram.com/wondrkart67" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                    <InstagramIcon className="h-5 w-5" />
                    <span className="sr-only">Instagram</span>
                </Link>
                <Link href="https://t.me/wondrkart09" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                    <TelegramIcon className="h-5 w-5" />
                    <span className="sr-only">Telegram</span>
                </Link>
                <Link href="https://youtube.com/@wondrkart" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                    <YoutubeIcon className="h-5 w-5" />
                    <span className="sr-only">YouTube</span>
                </Link>
            </div>
        </div>
      </footer>
    </div>
  );
}

import { AuthProvider } from '@/contexts/auth-context';

export default function LandingPage() {
  return (
    <AuthProvider>
      <LandingPageContent />
    </AuthProvider>
  )
}
