
"use client";

import { User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GradientCard } from './gradient-card';
import { useAuth } from '@/contexts/auth-context';
import { Button } from './ui/button';

export default function AccountPage() {
    const { user, signOut } = useAuth();
    
  return (
    <div className="space-y-8">
      <GradientCard>
        <Card className="bg-card/80 backdrop-blur-sm text-center">
          <CardHeader>
            <CardTitle className="font-headline flex items-center justify-center gap-2">
              <User className="text-primary" />
              My Account
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center min-h-[40vh] space-y-4">
            <h3 className="text-2xl font-bold">Coming Soon!</h3>
            <p className="text-muted-foreground max-w-sm">
                Full account management features are being developed. For now, you can sign out below if you are logged in.
            </p>
            {user && (
              <Button onClick={signOut} variant="outline" className="w-full max-w-xs">Sign Out</Button>
            )}
          </CardContent>
        </Card>
      </GradientCard>
    </div>
  );
}
