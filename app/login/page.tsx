'use client';

import { useRouter } from 'next/navigation';
import { BolmsoLoginRedirect } from '@bolmso/auth/client';

export default function LoginPage() {
  const router = useRouter();

  return (
    <BolmsoLoginRedirect
      app="mise"
      defaultNext="/"
      checkExistingSession
      onExistingSession={() => router.push('/')}
      renderRedirecting={() => (
        <div
          className="min-h-screen flex items-center justify-center"
          style={{ background: 'var(--color-bg)' }}
        >
          <div className="text-center">
            <div
              className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4"
              style={{ borderColor: 'var(--color-primary)' }}
            />
            <p style={{ color: 'var(--color-text)' }}>
              Redirecting to bolmso.app login…
            </p>
          </div>
        </div>
      )}
    />
  );
}
