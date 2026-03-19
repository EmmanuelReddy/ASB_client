"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getHomeForRole } from "@/components/RoleGate";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const { user, ready, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && user) {
      router.replace(getHomeForRole(user.role));
    }
  }, [ready, router, user]);

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 text-sm font-semibold text-slate-500">
        Loading marketplace...
      </main>
    );
  }

  return (
    <main className="min-h-screen px-6 py-14">
      <div className="glass-panel mx-auto max-w-4xl rounded-[2.25rem] p-8 sm:p-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.38em] text-slate-500">
          Marketplace
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-[-0.05em] text-slate-950 sm:text-5xl">
          Role-based marketplace dashboards for buyers, sellers, and admins.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
          Register, sign in, browse approved products, manage stock, review bookings, moderate listings,
          and chat in real time from one shared interface.
        </p>

        {user ? (
          <div className="subtle-card mt-10 space-y-4 rounded-[1.75rem] p-6">
            <p className="text-lg text-slate-700">
              Signed in as <span className="font-semibold">{user.name}</span>
            </p>
            <p className="text-sm text-slate-600">{user.email}</p>
            <p className="text-sm text-slate-600">Role: {user.role}</p>
            <div className="flex gap-3">
              <Link
                href={getHomeForRole(user.role)}
                className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Open Dashboard
              </Link>
              <button
                onClick={logout}
                className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Logout
              </button>
            </div>
          </div>
        ) : (
          <div className="subtle-card mt-10 space-y-4 rounded-[1.75rem] p-6">
            <p className="text-slate-700">
              You are not signed in yet. Create an account or log in to enter the marketplace.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Go to Login
              </Link>
              <Link
                href="/register"
                className="inline-flex rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Create Account
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
