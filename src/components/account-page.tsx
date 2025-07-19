
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, LogIn } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { GradientCard } from './gradient-card';
import { useAuth } from '@/contexts/auth-context';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { useToast } from '@/hooks/use-toast';

const authSchema = z.object({
  email: z.string().email('Invalid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters long.'),
});

type AuthFormData = z.infer<typeof authSchema>;

export default function AccountPage() {
  const { user, signOut, signIn, signUp } = useAuth();
  const [isLoginView, setIsLoginView] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<AuthFormData>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });
  
  const { isSubmitting } = form.formState;

  const onSubmit = async (data: AuthFormData) => {
    setAuthError(null);
    try {
      if (isLoginView) {
        await signIn(data.email, data.password);
        toast({ title: "Login Successful", description: "Welcome back!" });
      } else {
        await signUp(data.email, data.password);
        toast({ title: "Registration Successful", description: "Welcome to Wondr AI!" });
      }
      form.reset();
    } catch (error: any) {
      console.error("Authentication error:", error.message);
      setAuthError(error.message || "An unexpected error occurred.");
    }
  };

  if (user) {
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
              <div className="flex flex-col items-center space-y-4">
                <p>Welcome back, {user.email}</p>
                <Button onClick={signOut} variant="outline" className="w-full max-w-xs">Sign Out</Button>
              </div>
            </CardContent>
          </Card>
        </GradientCard>
      </div>
    );
  }

  return (
    <GradientCard>
      <Card className="bg-card/80 backdrop-blur-sm">
        <CardHeader className="text-center">
          <CardTitle className="font-headline flex items-center justify-center gap-2">
            <LogIn className="text-primary" />
            {isLoginView ? 'Welcome Back' : 'Create Account'}
          </CardTitle>
          <CardDescription>
            {isLoginView ? 'Sign in to access your private gallery.' : 'Sign up to start saving your creations.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="you@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {authError && (
                <p className="text-sm font-medium text-destructive">{authError}</p>
              )}
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? 'Loading...' : (isLoginView ? 'Login' : 'Sign Up')}
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex justify-center">
            <Button variant="link" onClick={() => {
                setIsLoginView(!isLoginView)
                setAuthError(null);
                form.reset();
            }}>
                {isLoginView ? "Don't have an account? Sign Up" : "Already have an account? Login"}
            </Button>
        </CardFooter>
      </Card>
    </GradientCard>
  );
}
