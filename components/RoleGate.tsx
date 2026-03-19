'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

type Role = 'BUYER' | 'SELLER' | 'ADMIN';

export function RoleGate({
  allow,
  children,
}: {
  allow?: Role[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, ready } = useAuth();

  useEffect(() => {
    if (!ready) {
      return;
    }

    if (!user) {
      router.replace('/login');
      return;
    }

    if (allow && !allow.includes(user.role)) {
      router.replace(getHomeForRole(user.role));
    }

    if (!allow || allow.includes(user.role)) {
      window.localStorage.setItem(getRouteStorageKey(user.role), window.location.pathname);
    }
  }, [allow, ready, router, user]);

  if (!ready || !user || (allow && !allow.includes(user.role))) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm font-semibold text-slate-500">
        Loading your dashboard...
      </div>
    );
  }

  return <>{children}</>;
}

export function getHomeForRole(role: Role) {
  if (role === 'SELLER') return '/seller/products';
  if (role === 'ADMIN') return '/admin/stats';
  return '/marketplace';
}

export function getPreferredRoute(role: Role) {
  if (typeof window === 'undefined') {
    return getHomeForRole(role);
  }

  return window.localStorage.getItem(getRouteStorageKey(role)) || getHomeForRole(role);
}

function getRouteStorageKey(role: Role) {
  return `last-route:${role}`;
}
