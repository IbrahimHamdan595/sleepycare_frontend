import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../store/auth';
import { useHydrated } from './useHydrated';

/**
 * For pages that only make sense signed in (My orders, My account).
 * A visitor who arrives signed out is sent to sign in, then back to `path`.
 * Someone who signs out while on the page goes home instead.
 * Returns true once the page can render: after the first render (the stored
 * login is only known in the browser) and only for a signed-in user.
 */
export function useRequireSignIn(path: string): boolean {
  const router = useRouter();
  const hydrated = useHydrated();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const wasSignedIn = useRef(false);

  useEffect(() => {
    if (!hydrated) return;
    if (isAuthenticated) {
      wasSignedIn.current = true;
      return;
    }
    router.replace(wasSignedIn.current ? '/' : `/auth/login?redirect=${encodeURIComponent(path)}`);
  }, [hydrated, isAuthenticated, path, router]);

  return hydrated && isAuthenticated;
}
