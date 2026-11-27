import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserRead } from '../api/types';
import { authApi } from '../api/api';
import { setOnTokenExpired } from '../api/client';

interface AuthStore {
  user: UserRead | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  /** True when the server refused the stored sign-in (expired), not when the user signed out. */
  sessionExpired: boolean;
  setUser: (user: UserRead | null) => void;
  logout: () => void;
  expireSession: () => void;
  checkAuth: () => Promise<void>;
}

const clearStoredSignIn = () => {
  authApi.logout();
  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth-storage');
    localStorage.removeItem('token');
  }
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => {
      // Register the token expired callback (only on client side)
      if (typeof window !== 'undefined') {
        setOnTokenExpired(() => get().expireSession());
      }

      return {
        user: null,
        isAuthenticated: false,
        // Checked once per page load by AuthBootstrap when a token is stored.
        isLoading: false,
        sessionExpired: false,

        setUser: (user: UserRead | null) => {
          set({
            user,
            isAuthenticated: !!user,
            isLoading: false,
            sessionExpired: false,
          });
        },

        logout: () => {
          clearStoredSignIn();
          set({ user: null, isAuthenticated: false, isLoading: false, sessionExpired: false });
        },

        expireSession: () => {
          clearStoredSignIn();
          set({ user: null, isAuthenticated: false, isLoading: false, sessionExpired: true });
        },

        checkAuth: async () => {
          try {
            const user = await authApi.getCurrentUser();
            set({ user, isAuthenticated: true, isLoading: false, sessionExpired: false });
          } catch {
            // A 401 has already ended the session (the API client calls expireSession).
            // Any other failure, such as the server waking up, keeps the shopper signed in.
            set({ isLoading: false });
          }
        },
      };
    },
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
