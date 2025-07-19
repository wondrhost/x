
"use client";

import { Clapperboard } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GradientCard } from '@/components/gradient-card';
import { Button } from './ui/button';

export default function VideoGenerator() {
  return (
    <div className="space-y-8">
      <GradientCard>
        <Card className="bg-card/80 backdrop-blur-sm text-center">
          <CardHeader>
            <CardTitle className="font-headline flex items-center justify-center gap-2">
              <Clapperboard className="text-primary" />
              Video Generation
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center min-h-[40vh] space-y-4">
            <h3 className="text-2xl font-bold">Coming Soon!</h3>
            <p className="text-muted-foreground max-w-sm">
              Real video generation capabilities are on their way. Stay tuned for exciting updates!
            </p>
          </CardContent>
        </Card>
      </GradientCard>
    </div>
  );
}

    