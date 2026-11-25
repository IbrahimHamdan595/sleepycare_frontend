'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { useAuth } from '@/lib/hooks/useAuth';
import { useHydrated } from '@/lib/hooks/useHydrated';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const { isAuthenticated, isAdmin } = useAuth();
  const allowed = hydrated && isAuthenticated && isAdmin;

  // The backend refuses non-admins anyway; this keeps them out of the screens.
  useEffect(() => {
    if (hydrated && !allowed) router.replace('/auth/login?redirect=/admin');
  }, [hydrated, allowed, router]);

  if (!allowed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100" role="status">
        <div className="w-10 h-10 border-4 border-primary-700 border-t-transparent rounded-full animate-spin" aria-hidden="true" />
        <span className="sr-only">Checking your access</span>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="px-4 pt-20 pb-8 sm:px-8 lg:p-12">{children}</div>
      </main>
    </div>
  );
}
