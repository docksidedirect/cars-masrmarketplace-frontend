import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { Car, Home, Calendar, Settings, LogOut, User, Shield, ShoppingCart, MessageSquare, BarChart3 } from 'lucide-react';

export function DesktopSidebar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { tenant } = useTenant();

  const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/cars', label: 'Browse', icon: Car },
    ...(user ? [{ href: '/dashboard', label: 'My Activity', icon: Calendar }] : []),
    ...(user?.role === 'ADMIN' || user?.role === 'MANAGER' ? [
      { href: '/admin', label: 'Dashboard', icon: BarChart3 },
      { href: '/admin/cars', label: 'Cars', icon: Car },
      { href: '/admin/bookings', label: 'Bookings', icon: Calendar },
      { href: '/admin/inquiries', label: 'Inquiries', icon: MessageSquare },
      { href: '/admin/users', label: 'Users', icon: User },
      { href: '/admin/settings', label: 'Settings', icon: Settings },
    ] : []),
  ];

  const isActive = (href: string) => router.pathname === href || router.pathname.startsWith(href + '/');

  return (
    <aside className="hidden lg:flex flex-col w-72 h-screen fixed left-0 top-0 bg-white border-r border-gray-100 z-40">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-3 group">
          {tenant?.logoUrl && (
            <img src={tenant.logoUrl} alt="" className="w-10 h-10 rounded-xl object-cover shadow-sm" />
          )}
          <div>
            <p className="font-bold text-lg leading-tight" style={{ color: 'var(--tenant-color)' }}>
              {tenant?.name || 'CarMaster Pro'}
            </p>
            <p className="text-xs text-gray-400">Buy · Sell · Rent</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-0.5 overflow-y-auto scrollbar-hide">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isActive(item.href)
                ? 'bg-gray-900 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <item.icon size={18} />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        {user ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="w-9 h-9 rounded-full bg-[var(--tenant-color)]/10 flex items-center justify-center flex-shrink-0 text-sm font-bold" style={{ color: 'var(--tenant-color)' }}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex w-full items-center gap-3 px-4 py-2.5 rounded-xl text-red-600 hover:bg-red-50 transition-colors text-sm font-medium"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
            style={{ backgroundColor: 'var(--tenant-color)', color: 'white' }}
          >
            <User size={18} />
            Sign In
          </Link>
        )}
      </div>
    </aside>
  );
}
