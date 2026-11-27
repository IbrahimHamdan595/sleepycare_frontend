'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { authApi } from '@/lib/api/api';
import { useAuthStore } from '@/lib/store/auth';
import { safeRedirect } from '@/lib/safeRedirect';

const inputClass =
  'w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg placeholder:text-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none';

const FIELDS = [
  { name: 'name', label: 'Full name', type: 'text', autoComplete: 'name', icon: User },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', icon: Mail },
  { name: 'password', label: 'Password (at least 6 characters)', type: 'password', autoComplete: 'new-password', icon: Lock },
  { name: 'confirmPassword', label: 'Repeat the password', type: 'password', autoComplete: 'new-password', icon: Lock },
] as const;

function RegisterForm() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  // Where the shopper was going before being asked to sign in (e.g. /checkout).
  const redirect = useSearchParams().get('redirect');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('The two passwords are different.');
      return;
    }

    setLoading(true);
    try {
      await authApi.register({ name: formData.name, email: formData.email, password: formData.password });
      const user = await authApi.getCurrentUser();
      setUser(user);
      // Signed in already: carry on to where they were going (e.g. checkout).
      router.push(safeRedirect(redirect));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We couldn’t create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loginHref = redirect ? `/auth/login?redirect=${encodeURIComponent(redirect)}` : '/auth/login';

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create your account</h1>
          <p className="text-gray-700">To place orders and follow their delivery.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div role="alert" className="bg-red-50 text-red-800 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {FIELDS.map(({ name, label, type, autoComplete, icon: Icon }) => (
            <div key={name}>
              <label htmlFor={`register-${name}`} className="block text-sm font-medium text-gray-800 mb-2">
                {label}
              </label>
              <div className="relative">
                <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" aria-hidden="true" />
                <input
                  id={`register-${name}`}
                  name={name}
                  type={type}
                  autoComplete={autoComplete}
                  value={formData[name]}
                  onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
                  required
                  minLength={type === 'password' ? 6 : undefined}
                  className={inputClass}
                />
              </div>
            </div>
          ))}

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? 'Creating your account...' : 'Create account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-gray-700">
          Already have an account?{' '}
          <Link href={loginHref} className="text-primary-700 font-semibold hover:text-primary-800 hover:underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

// useSearchParams needs a Suspense boundary on a prerendered page.
export default function RegisterPage() {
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
      <RegisterForm />
    </Suspense>
  );
}
