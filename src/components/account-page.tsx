
"use client";

import { User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GradientCard } from './gradient-card';
import { useAuth } from '@/contexts/auth-context';
import { Button } from './ui/button';
import SettingsPage from './settings-page'; // Assuming settings content is what you want

export default function AccountPage() {
    const { user, signOut } = useAuth();
    
  return (
    <div className="space-y-8">
      <GradientCard>
        <Card className="bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-headline flex items-center justify-center gap-2">
              <User className="text-primary" />
              My Account
            </CardTitle>
          </CardHeader>
          <CardContent>
            {user ? (
                <div className="flex flex-col items-center space-y-4">
                    <p>Welcome, {user.email}</p>
                    <Button onClick={signOut} variant="outline" className="w-full max-w-xs">Sign Out</Button>
                </div>
            ) : (
                 <p className="text-center text-muted-foreground">Please log in to manage your account.</p>
            )}
          </CardContent>
        </Card>
      </GradientCard>

      <SettingsPage />

    </div>
  );
}
