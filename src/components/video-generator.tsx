
"use client";

import { Clapperboard } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GradientCard } from './gradient-card';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

export default function VideoGenerator() {
  return (
    <div className="space-y-8">
      <GradientCard>
        <Card className="bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Clapperboard className="text-primary" />
              Video Generation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Alert>
              <Clapperboard className="h-4 w-4" />
              <AlertTitle>Feature Temporarily Unavailable</AlertTitle>
              <AlertDescription>
                Due to extremely high demand, the video generation feature is currently disabled. We are working hard to increase capacity. Please check back later!
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </GradientCard>
    </div>
  );
}
