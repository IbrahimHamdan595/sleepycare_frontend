import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiRequestError } from '@/lib/api/client';
import { authApi } from '@/lib/api/api';
import { useAuthStore } from '@/lib/store/auth';
import { signedOutDestination } from '@/lib/hooks/useRequireSignIn';

const RANA = { id: 'u1', name: 'Rana', email: 'rana@test.dev', role: 'user' } as const;

afterEach(() => {
  vi.restoreAllMocks();
  useAuthStore.setState({ user: null, isAuthenticated: false, isLoading: false, sessionExpired: false });
});

describe('checking a stored sign-in on page load', () => {
  it('keeps the shopper signed in when the server is briefly unreachable', async () => {
    useAuthStore.setState({ user: RANA as never, isAuthenticated: true });
    vi.spyOn(authApi, 'getCurrentUser').mockRejectedValue(new ApiRequestError(502, { detail: 'Bad gateway' }));
    await useAuthStore.getState().checkAuth();
    expect(useAuthStore.getState()).toMatchObject({ isAuthenticated: true, user: RANA });
  });

  it('marks a sign-in the server refused as expired, not as a sign-out', () => {
    useAuthStore.setState({ user: RANA as never, isAuthenticated: true });
    useAuthStore.getState().expireSession();
    expect(useAuthStore.getState()).toMatchObject({ isAuthenticated: false, user: null, sessionExpired: true });
  });

  it('a sign-out the shopper chose is not an expiry', () => {
    useAuthStore.setState({ user: RANA as never, isAuthenticated: true, sessionExpired: true });
    useAuthStore.getState().logout();
    expect(useAuthStore.getState()).toMatchObject({ isAuthenticated: false, sessionExpired: false });
  });
});

describe('where a signed-out visitor of My orders goes', () => {
  it('to sign in, and back, when they arrived signed out', () => {
    expect(signedOutDestination('/orders', false, false)).toBe('/auth/login?redirect=%2Forders');
  });

  it('to sign in, and back, when their sign-in expired on the page', () => {
    expect(signedOutDestination('/orders', true, true)).toBe('/auth/login?redirect=%2Forders');
  });

  it('home, when they signed out on the page themselves', () => {
    expect(signedOutDestination('/orders', true, false)).toBe('/');
  });
});
