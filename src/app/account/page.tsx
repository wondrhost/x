
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

// This page now redirects to the main app shell, which handles the account tab.
export default function AccountRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/#settings');
  }, [router]);

  return (
    <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
    </div>
  );
}
