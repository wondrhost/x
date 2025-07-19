import SettingsPage from '@/components/settings-page';
import { AuthProvider } from '@/contexts/auth-context';

export default function Settings() {
  return (
    <AuthProvider>
      <SettingsPage />
    </AuthProvider>
  );
}
