'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { authApi } from '@/lib/api/api';
import { useAuthStore } from '@/lib/store/auth';
import { safeRedirect } from '@/lib/safeRedirect';

const inputClass =
  'w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg placeholder:text-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none';

function LoginForm() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  // Where the shopper was going before being asked to sign in (e.g. /checkout).
  const redirect = useSearchParams().get('redirect');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authApi.login(email, password);
      const user = await authApi.getCurrentUser();
      setUser(user);
      router.push(safeRedirect(redirect, user.role === 'admin' ? '/admin' : '/shop'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That email and password don’t match. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const registerHref = redirect ? `/auth/register?redirect=${encodeURIComponent(redirect)}` : '/auth/register';

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back</h1>
          <p className="text-gray-700">Sign in to see your orders and check out.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div role="alert" className="bg-red-50 text-red-800 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-gray-800 mb-2">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" aria-hidden="true" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="login-password" className="block text-sm font-medium text-gray-800">
                Password
              </label>
              <Link href="/auth/forgot-password" className="text-sm text-primary-700 hover:text-primary-800 hover:underline underline-offset-4">
                Forgot your password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" aria-hidden="true" />
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={inputClass}
              />
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <p className="mt-6 text-center text-gray-700">
          New to SleepyCare?{' '}
          <Link href={registerHref} className="text-primary-700 font-semibold hover:text-primary-800 hover:underline underline-offset-4">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

// useSearchParams needs a Suspense boundary on a prerendered page.
export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center" role="status">
            <div className="animate-spin w-8 h-8 border-4 border-primary-700 border-t-transparent rounded-full mx-auto" aria-hidden="true"></div>
            <span className="sr-only">Loading</span>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
