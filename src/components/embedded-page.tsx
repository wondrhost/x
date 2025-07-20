
'use client';

import { ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Skeleton } from './ui/skeleton';
import { useState } from 'react';

interface EmbeddedPageProps {
  url: string;
  title: string;
  onBack: () => void;
}

export default function EmbeddedPage({ url, title, onBack }: EmbeddedPageProps) {
    const [isLoading, setIsLoading] = useState(true);
  
    return (
    <div className="h-full flex flex-col">
      <header className="flex items-center p-4 border-b">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft />
          <span className="sr-only">Back</span>
        </Button>
        <h1 className="text-xl font-headline font-bold ml-4">{title}</h1>
      </header>
      <div className="flex-1 relative">
        {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
                 <Skeleton className="w-full h-full" />
            </div>
        )}
        <iframe
          src={url}
          className="w-full h-full border-0"
          title={title}
          onLoad={() => setIsLoading(false)}
        ></iframe>
      </div>
    </div>
  );
}
