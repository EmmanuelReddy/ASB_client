'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const roleLinks = {
  BUYER: [
    { href: '/marketplace', label: 'Marketplace' },
    { href: '/bookings', label: 'My Bookings' },
  ],
  SELLER: [
    { href: '/seller/products', label: 'My Products' },
    { href: '/seller/sales', label: 'Sales' },
  ],
  ADMIN: [
    { href: '/admin/stats', label: 'System Stats' },
    { href: '/admin/users', label: 'User Management' },
  ],
} as const;

export function Navbar() {
  const pathname = usePathname();
  const { user, ready, logout } = useAuth();

  const links = user ? roleLinks[user.role] : [];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-[rgba(245,244,239,0.88)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href={user ? '/' : '/'} className="text-xl font-black tracking-[-0.04em] text-slate-950">
            ASB Marketplace
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {ready && !user && (
              <>
                <NavLink href="/login" label="Login" pathname={pathname} />
                <NavLink href="/register" label="Register" pathname={pathname} />
              </>
            )}
            {ready && user && links.map((link) => (
              <NavLink key={link.href} href={link.href} label={link.label} pathname={pathname} />
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {ready && user ? (
            <>
              <Link
                href="/chat"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300/80 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-400 hover:bg-white"
              >
                <MessageCircle size={16} />
                Chat
              </Link>
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{user.role}</p>
              </div>
              <button
                onClick={logout}
                className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Logout
              </button>
            </>
          ) : null}
        </div>
      </div>

      {ready && (
        <nav className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-4 md:hidden sm:px-6">
          {!user && (
            <>
              <NavLink href="/login" label="Login" pathname={pathname} />
              <NavLink href="/register" label="Register" pathname={pathname} />
            </>
          )}
          {user && links.map((link) => (
            <NavLink key={link.href} href={link.href} label={link.label} pathname={pathname} />
          ))}
          {user && <NavLink href="/chat" label="Chat" pathname={pathname} />}
        </nav>
      )}
    </header>
  );
}

function NavLink({
  href,
  label,
  pathname,
}: {
  href: string;
  label: string;
  pathname: string;
}) {
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={`rounded-full px-4 py-2 text-sm font-semibold ${
        isActive
          ? 'bg-slate-950 text-white'
          : 'text-slate-600 hover:bg-white/80 hover:text-slate-950'
      }`}
    >
      {label}
    </Link>
  );
}
