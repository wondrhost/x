
import AppShell from '@/components/app-shell';
import { AuthProvider } from '@/hooks/use-auth';
import AuthGate from '@/components/auth-gate';

export default function HomePage() {
  return (
    <AuthProvider>
        <AuthGate>
            <AppShell />
        </AuthGate>
    </AuthProvider>
  );
}
