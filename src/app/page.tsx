
import AppShell from '@/components/app-shell';
import { AuthProvider } from '@/hooks/use-auth';
import AuthGate from '@/components/auth-gate';
import { CreditsProvider } from '@/hooks/use-credits';

export default function HomePage() {
  return (
    <AuthProvider>
        <CreditsProvider>
            <AuthGate>
                <AppShell />
            </AuthGate>
        </CreditsProvider>
    </AuthProvider>
  );
}
