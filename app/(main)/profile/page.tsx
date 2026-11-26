"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, LogOut, Mail, Package, User } from "lucide-react";
import { useOrders } from "@/lib/hooks/useQueries";
import { useAuth } from "@/lib/hooks/useAuth";
import { useRequireSignIn } from "@/lib/hooks/useRequireSignIn";
import { Button } from "@/components/ui/Button";
import { orderNumber, statusLabel } from "@/lib/orders";

// The account page: who you are, your orders, and signing out.
// (Profile editing, notification settings and account deletion will come
// back when the backend supports them; until then nothing here pretends to.)
export default function ProfilePage() {
  const router = useRouter();
  const signedIn = useRequireSignIn("/profile");
  const { user, logout } = useAuth();
  const { data: orders = [] } = useOrders();

  if (!signedIn || !user) {
    return (
      <div className="flex justify-center items-center min-h-[400px]" role="status">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-700" aria-hidden="true" />
        <span className="sr-only">Loading your account</span>
      </div>
    );
  }

  const latest = [...orders].sort((a, b) => b.created_at.localeCompare(a.created_at))[0];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <section className="bg-white rounded-2xl shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 shrink-0 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="w-7 h-7 text-primary-700" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl font-bold text-gray-900 break-words">{user.name}</h1>
              <p className="text-gray-700 flex items-center gap-1">
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="break-all">{user.email}</span>
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              logout();
              router.push("/");
            }}
            className="flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Sign out
          </Button>
        </section>

        <Link
          href="/orders"
          className="bg-white rounded-2xl shadow-sm p-6 flex items-center justify-between gap-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-4">
            <Package className="w-8 h-8 text-primary-700" aria-hidden="true" />
            <div>
              <p className="text-lg font-semibold text-gray-900">My orders</p>
              <p className="text-gray-700">
                {latest
                  ? `Latest: ${orderNumber(latest.id)}, ${statusLabel(latest.status).toLowerCase()}`
                  : "You haven't ordered yet"}
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-600" aria-hidden="true" />
        </Link>

        <section className="bg-white rounded-2xl shadow-sm p-6 text-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Need to change something?</h2>
          <p>
            To change your name or email, or to close your account, contact us on{" "}
            <a href="tel:+96178749190" className="font-semibold text-primary-700 hover:underline underline-offset-4">
              +961 78 749 190
            </a>{" "}
            or{" "}
            <a
              href="mailto:sleepycare.lb@gmail.com"
              className="font-semibold text-primary-700 hover:underline underline-offset-4"
            >
              sleepycare.lb@gmail.com
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
