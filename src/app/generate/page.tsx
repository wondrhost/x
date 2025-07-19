import AppShell from '@/components/app-shell';
import { AuthProvider } from '@/contexts/auth-context';

export default function GeneratePage() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
