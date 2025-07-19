
"use client";

import { User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GradientCard } from './gradient-card';
import { useAuth } from '@/contexts/auth-context';
import { Button } from './ui/button';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export default function AccountPage() {
    const { user, signOut } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const handleSignInRedirect = () => {
        router.push('/#account');
        // This is a placeholder since the auth logic is now in a different component
        // which isn't being rendered. We'll show a toast for now.
        toast({ title: 'Please Sign In', description: 'Redirecting to sign in page.'});
    };
    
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
             {user ? (
                <>
                    <h3 className="text-2xl font-bold">Coming Soon!</h3>
                    <p className="text-muted-foreground max-w-sm">
                        Full account management features are being developed. For now, you can sign out below.
                    </p>
                    <Button onClick={signOut} variant="outline" className="w-full max-w-xs">Sign Out</Button>
                </>
             ) : (
                <>
                    <h3 className="text-2xl font-bold">Please Sign In</h3>
                     <p className="text-muted-foreground max-w-sm">
                       You need to be signed in to view this page.
                    </p>
                    <Button onClick={handleSignInRedirect} className="w-full max-w-xs">Go to Sign In</Button>
                </>
             )}
          </CardContent>
        </Card>
      </GradientCard>
    </div>
  );
}
