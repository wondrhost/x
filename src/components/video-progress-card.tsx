
"use client";

import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { LoaderCircle } from 'lucide-react';
import { GradientCard } from '@/components/gradient-card';
import type { Creation } from '@/lib/types';


const VideoProgressCard = ({ creation }: { creation: Creation }) => {
    return (
        <GradientCard>
            <Card className="bg-card/80 backdrop-blur-sm h-full flex flex-col group overflow-hidden">
                <CardContent className="p-0 relative">
                    <div className="aspect-square relative w-full flex flex-col items-center justify-center bg-muted/50 p-4 text-center">
                        <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
                        <p className="mt-2 text-sm text-muted-foreground">Generating video...</p>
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
