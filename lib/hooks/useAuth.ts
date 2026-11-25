import { useAuthStore } from '../store/auth';

/** The signed-in user. The session itself is checked once per page load by AuthBootstrap. */
export function useAuth() {
  const { user, isAuthenticated, isLoading, setUser, logout } = useAuthStore();

  return {
    user,
    isAuthenticated,
    isLoading,
    isAdmin: user?.role === 'admin',
    isUser: user?.role === 'user',
    setUser,
    logout,
  };
}
