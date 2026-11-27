import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../store/auth';
import { useHydrated } from './useHydrated';

/**
 * Where a signed-out visitor of a signed-in-only page goes: home if they just
 * signed out themselves, otherwise (arrived signed out, or their sign-in
 * expired) to sign in and back to `path`.
 */
export function signedOutDestination(path: string, wasSignedIn: boolean, sessionExpired: boolean): string {
  return wasSignedIn && !sessionExpired ? '/' : `/auth/login?redirect=${encodeURIComponent(path)}`;
}

/**
 * For pages that only make sense signed in (My orders, My account).
 * Returns true once the page can render: after the first render (the stored
 * login is only known in the browser) and only for a signed-in user.
 */
export function useRequireSignIn(path: string): boolean {
  const router = useRouter();
  const hydrated = useHydrated();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const sessionExpired = useAuthStore((s) => s.sessionExpired);
  const wasSignedIn = useRef(false);

  useEffect(() => {
    if (!hydrated) return;
    if (isAuthenticated) {
      wasSignedIn.current = true;
      return;
    }
    router.replace(signedOutDestination(path, wasSignedIn.current, sessionExpired));
  }, [hydrated, isAuthenticated, sessionExpired, path, router]);

  return hydrated && isAuthenticated;
}
