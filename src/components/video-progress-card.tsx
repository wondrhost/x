
"use client";

import { useEffect, useState } from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { LoaderCircle } from 'lucide-react';
import { GradientCard } from '@/components/gradient-card';
import { Progress } from './ui/progress';
import type { Creation } from '@/lib/types';

const ESTIMATED_GENERATION_TIME = 60; // 60 seconds

const VideoProgressCard = ({ creation }: { creation: Creation }) => {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        setProgress(0);
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 99) {
                    clearInterval(interval);
                    return 99;
                }
                return prev + (100 / ESTIMATED_GENERATION_TIME);
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [creation.id]);


    return (
        <GradientCard>
            <Card className="bg-card/80 backdrop-blur-sm h-full flex flex-col group overflow-hidden">
                <CardContent className="p-0 relative">
                    <div className="aspect-square relative w-full flex flex-col items-center justify-center bg-muted/50 p-4 text-center">
                        <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
                        <p className="mt-2 text-sm text-muted-foreground">Generating video...</p>
                        <div className="w-full mt-4">
                            <Progress value={progress} className="h-2" />
                            <p className="text-xs text-center mt-1 text-muted-foreground">{Math.round(progress)}%</p>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="p-2 mt-auto border-t">
                    <p className="text-xs text-muted-foreground truncate px-2">{creation.prompt}</p>
                </CardFooter>
            </Card>
        </GradientCard>
    )
};

export default VideoProgressCard;
