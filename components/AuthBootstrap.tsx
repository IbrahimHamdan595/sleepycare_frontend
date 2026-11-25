'use client';

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { useAuthStore } from '@/lib/store/auth';

/**
 * Runs once per page load:
 * - a stored login is checked with the server, so an expired one signs the
 *   user out instead of failing at checkout;
 * - when the signed-in user changes (sign in, sign out), cached data is
 *   dropped, so nobody sees the previous person's orders.
 */
export function AuthBootstrap() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const { isAuthenticated, checkAuth, logout } = useAuthStore.getState();
    if (apiClient.getToken()) {
      checkAuth();
    } else if (isAuthenticated) {
      logout();
    }
  }, []);

  useEffect(
    () =>
      useAuthStore.subscribe((state, previous) => {
        if (state.user?.id !== previous.user?.id) queryClient.clear();
      }),
    [queryClient]
  );

  return null;
}
