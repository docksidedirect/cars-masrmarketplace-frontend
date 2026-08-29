import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { Menu, X, Car, Home, Calendar, Settings, LogOut, User, Shield, BarChart3, MessageSquare } from 'lucide-react';

export function MobileNav() {
  const [open, setOpen] = useState(false);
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

  return (
    <>
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg flex items-center gap-2" style={{ color: 'var(--tenant-color)' }}>
          {tenant?.logoUrl && <img src={tenant.logoUrl} alt="" className="w-7 h-7 rounded-lg object-cover" />}
          {tenant?.name || 'CarMaster Pro'}
        </Link>
        <button onClick={() => setOpen(!open)} className="p-2 -mr-2 rounded-lg hover:bg-gray-100 transition-colors">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden fixed inset-0 z-40 bg-white pt-14">
          <div className="p-4 space-y-0.5">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors">
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
            <div className="border-t border-gray-100 my-2" />
            {user ? (
              <>
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="w-8 h-8 rounded-full bg-[var(--tenant-color)]/10 flex items-center justify-center text-xs font-bold" style={{ color: 'var(--tenant-color)' }}>
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                </div>
                <button onClick={() => { logout(); setOpen(false); }}
                  className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-colors">
                  <LogOut size={20} />
                  <span className="font-medium">Logout</span>
                </button>
              </>
            ) : (
              <Link href="/login" onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-white"
                style={{ backgroundColor: 'var(--tenant-color)' }}>
                <User size={20} /> Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
