
"use client";

import { Clapperboard, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { GradientCard } from './gradient-card';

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
            <div className="flex flex-col items-center justify-center text-center p-8 space-y-4">
                <Settings className="h-16 w-16 text-muted-foreground animate-spin" style={{ animationDuration: '3s' }}/>
                <h3 className="text-xl font-bold">Under Maintenance</h3>
                <p className="text-muted-foreground">
                    The video generation feature is currently undergoing scheduled maintenance. 
                    <br />
                    We are working hard to bring it back online soon.
                </p>
            </div>
          </CardContent>
        </Card>
      </GradientCard>
    </div>
  );
}
