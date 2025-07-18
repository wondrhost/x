import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles } from 'lucide-react';
import Image from 'next/image';

export default function LandingPage() {
  return (
    <div className="dark bg-background text-foreground min-h-screen flex flex-col font-body">
      <header className="p-4 flex items-center justify-between border-b border-border/50">
        <div className="flex items-center gap-2">
          <Sparkles className="text-primary h-6 w-6" />
          <h1 className="text-2xl font-headline font-bold text-primary">GeminiVision</h1>
        </div>
        <Button asChild variant="ghost">
          <Link href="/generate">Get Started</Link>
        </Button>
      </header>

      <main className="flex-1 flex items-center justify-center">
        <div className="container mx-auto px-4 py-16 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-4xl md:text-6xl font-headline font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary">
              Unleash Your Creativity with AI
            </h2>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground">
              Generate stunning images and videos from simple text prompts. GeminiVision brings your ideas to life with the power of generative AI. Effortless, fast, and incredibly creative.
            </p>
            <div className="mt-10">
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <Link href="/generate">
                  Start Creating Now <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="mt-16 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent z-10"></div>
            <Image 
              src="https://placehold.co/1200x600.png" 
              alt="AI generated art collage" 
              data-ai-hint="futuristic abstract art"
              width={1200} 
              height={600} 
              className="rounded-xl shadow-2xl shadow-primary/20"
            />
          </div>
        </div>
      </main>

       <footer className="text-center p-4 text-sm text-muted-foreground">
        Made by wondrkart (Priyanshu)
      </footer>
    </div>
  );
}
