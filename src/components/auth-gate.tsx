
'use client';

import { ReactNode, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'framer-motion';
import { LoaderCircle, ArrowRight } from 'lucide-react';
import { FirebaseError } from 'firebase/app';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import LandingPage from './landing-page';


const GoogleIcon = () => (
    <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
        <path fill="currentColor" d="M488 261.8C488 403.3 381.5 512 244 512 110.3 512 0 401.8 0 265.8c0-13.2 1-26.3 2.9-39.1H244v87.7H125.9c-6.9 33.4-26.1 61.2-52.7 78.2v53.4h68.2c41.3-38.3 64.6-93.7 64.6-157.6H488zM485.1 161H244V73.3h234.3c15.2 28.5 24.3 62.3 24.3 98.9v-1.2z"></path>
    </svg>
);


const LoginForm = ({ onLogin, onGoogleSignIn, isLoading }: { onLogin: (email:string, pass: string) => Promise<any>, onGoogleSignIn: () => void, isLoading: boolean}) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onLogin(email, password);
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)}/>
            </div>
             <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <LoaderCircle className="animate-spin mr-2"/>}
                Login
            </Button>
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>
            <Button variant="outline" type="button" className="w-full" onClick={onGoogleSignIn}>
                <GoogleIcon />
                Google
            </Button>
        </form>
    )
}

const RegisterForm = ({ onRegister, onGoogleSignIn, isLoading }: { onRegister: (email:string, pass: string) => Promise<any>, onGoogleSignIn: () => void, isLoading: boolean }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onRegister(email, password);
    }
    
    return (
         <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="new-email">Email</Label>
                <Input id="new-email" type="email" placeholder="m@example.com" required value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="new-password">Password</Label>
                <Input id="new-password" type="password" required value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <LoaderCircle className="animate-spin mr-2"/>}
                Create Account
            </Button>
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>
            <Button variant="outline" type="button" className="w-full" onClick={onGoogleSignIn}>
                <GoogleIcon />
                Google
            </Button>
        </form>
    )
}

const AuthModal = ({ onLogin, onRegister, onGoogleSignIn, isLoading, children }: { onLogin: any, onRegister: any, onGoogleSignIn: any, isLoading: boolean, children: ReactNode }) => {
    return (
        <Dialog>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="max-w-md w-full p-0">
                 <Tabs defaultValue="login" className="w-full">
                    <Card className="border-0 shadow-none">
                        <CardHeader className="text-center">
                            <motion.div
                                className="mx-auto"
                                animate={{ scale: [1, 1.05, 1] }}
                                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <svg width="48" height="48" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <circle cx="64" cy="64" r="64" fill="url(#paint0_linear_1_2_auth)"/>
                                    <path d="M101.838 43.9571C101.194 42.7543 99.5398 42.7543 98.8959 43.9571L87.531 64L98.8959 84.0429C99.5398 85.2457 101.194 85.2457 101.838 84.0429L107.516 73.0143C108.16 71.8114 108.16 69.4514 107.516 68.2486L101.838 43.9571Z" fill="white"/>
                                    <path d="M84.3429 27.6971C85.5457 27.0532 86.2914 26.0232 85.8057 25.1055C85.32 24.1878 84.1171 23.7741 83.1 24.2598L64 34.1143L44.9 24.2598C43.8829 23.7741 42.68 24.1878 42.1943 25.1055C41.7086 26.0232 42.4543 27.0532 43.6571 27.6971L62.2286 38.3429C63.2457 38.8286 64.7543 38.8286 65.7714 38.3429L84.3429 27.6971Z" fill="white"/>
                                    <path d="M26.1623 84.0429C26.8062 85.2457 28.4606 85.2457 29.1044 84.0429L40.4694 64L29.1044 43.9571C28.4606 42.7543 26.8062 42.7543 26.1623 43.9571L20.4844 54.9857C19.8406 56.1886 19.8406 58.5486 20.4844 59.7514L26.1623 84.0429Z" fill="white"/>
                                    <path d="M43.6571 100.303C42.4543 100.947 41.7086 101.977 42.1943 102.894C42.68 103.812 43.8829 104.226 44.9 103.74L64 93.8857L83.1 103.74C84.1171 104.226 85.32 103.812 85.8057 102.894C86.2914 101.977 85.5457 100.947 84.3429 100.303L65.7714 89.6571C64.7543 89.1714 63.2457 89.1714 62.2286 89.6571L43.6571 100.303Z" fill="white"/>
                                    <defs>
                                    <linearGradient id="paint0_linear_1_2_auth" x1="64" y1="0" x2="64" y2="128" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="#A855F7"/>
                                    <stop offset="1" stopColor="#6366F1"/>
                                    </linearGradient>
                                    </defs>
                                </svg>
                            </motion.div>
                            <CardTitle className="font-headline text-2xl mt-4">Welcome to Wondr AI</CardTitle>
                            <CardDescription>Sign in or create an account to continue</CardDescription>
                            <TabsList className="grid w-full grid-cols-2 mt-4">
                                <TabsTrigger value="login">Login</TabsTrigger>
                                <TabsTrigger value="register">Register</TabsTrigger>
                            </TabsList>
                        </CardHeader>
                        <CardContent className="px-6 pb-6">
                            <TabsContent value="login">
                                <LoginForm onLogin={onLogin} onGoogleSignIn={onGoogleSignIn} isLoading={isLoading}/>
                            </TabsContent>
                            <TabsContent value="register">
                                <RegisterForm onRegister={onRegister} onGoogleSignIn={onGoogleSignIn} isLoading={isLoading}/>
                            </TabsContent>
                        </CardContent>
                    </Card>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}


export default function AuthGate({ children }: { children: ReactNode }) {
  const { user, signInWithGoogle, signUpWithEmail, signInWithEmail } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const getFirebaseErrorMessage = (error: FirebaseError) => {
    switch (error.code) {
        case 'auth/invalid-email':
            return 'Please enter a valid email address.';
        case 'auth/user-disabled':
            return 'This user account has been disabled.';
        case 'auth/user-not-found':
            return 'No account found with this email.';
        case 'auth/wrong-password':
            return 'Incorrect password. Please try again.';
        case 'auth/email-already-in-use':
            return 'An account with this email already exists.';
        case 'auth/weak-password':
            return 'Password should be at least 6 characters.';
        case 'auth/too-many-requests':
            return 'Too many attempts. Please try again later.';
        default:
            return 'An unexpected error occurred. Please try again.';
    }
  }

  const handleAuthAction = async (action: Promise<any>) => {
    setIsLoading(true);
    try {
        await action;
    } catch(e) {
        const error = e as FirebaseError;
        console.error("Auth error:", error);
        toast({
            variant: "destructive",
            title: "Authentication Failed",
            description: getFirebaseErrorMessage(error),
        });
    } finally {
        setIsLoading(false);
    }
  }

  const handleLogin = (email: string, pass: string) => handleAuthAction(signInWithEmail(email, pass));
  const handleRegister = (email: string, pass: string) => handleAuthAction(signUpWithEmail(email, pass));
  const handleGoogleSignIn = () => handleAuthAction(signInWithGoogle());

  if (user) {
    return <>{children}</>;
  }

  const authModalProps = {
    onLogin: handleLogin,
    onRegister: handleRegister,
    onGoogleSignIn: handleGoogleSignIn,
    isLoading: isLoading,
  }

  return <LandingPage authModal={<AuthModal {...authModalProps}><Button>Get Started <ArrowRight className="ml-2" /></Button></AuthModal>} />;
}
