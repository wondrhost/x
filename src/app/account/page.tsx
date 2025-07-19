import AccountPage from '@/components/account-page';
import { AuthProvider } from '@/contexts/auth-context';

export default function Account() {
  return (
    <AuthProvider>
      <AccountPage />
    </AuthProvider>
  );
}
