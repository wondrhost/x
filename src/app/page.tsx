import AppShell from '@/components/app-shell';
import { AuthProvider } from '@/contexts/auth-context';

export default function HomePage() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
