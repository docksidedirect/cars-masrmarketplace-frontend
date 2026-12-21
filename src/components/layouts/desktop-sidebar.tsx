import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Car, LogOut, User } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { useLanguage } from '@/i18n/LanguageContext';
import { LanguageSwitcher } from '@/components/language-switcher';
import { buildNavItems, isNavActive } from './nav-items';

export function DesktopSidebar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { tenant } = useTenant();
  const { t } = useLanguage();
  const navItems = buildNavItems(user);
  return (
    <aside className="fixed inset-y-0 start-0 z-40 hidden w-72 flex-col bg-petrol-900 text-white lg:flex">
      <div className="border-b border-white/10 px-6 py-6">
        <Link href="/" className="flex items-center gap-3 rounded-lg">
          {tenant?.logoUrl
            ? <img src={tenant.logoUrl} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" />
            : <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-copper-500 text-white"><Car size={22} aria-hidden /></span>}
          <span className="min-w-0">
            <span className="block truncate text-lg font-extrabold leading-tight">{tenant?.name || 'CarMaster Pro'}</span>
            <span className="block text-xs font-medium uppercase tracking-wider text-sand-200/80">{t('brandTagline')}</span>
          </span>
        </Link>
      </div>
      <nav aria-label={t('mainNav')} className="scrollbar-hide flex-1 space-y-1 overflow-y-auto px-4 py-5">
        {navItems.map((item) => {
          const active = isNavActive(router.pathname, item.href);
          return (
            <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[44px] items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${active ? 'bg-white text-petrol-900' : 'text-sand-100/85 hover:bg-white/10 hover:text-white'}`}>
              {active && <span aria-hidden className="absolute inset-y-2 start-0 w-1 rounded-full bg-copper-500" />}
              <item.icon size={18} aria-hidden className="shrink-0 rtl:-scale-x-100" />
              <span className="truncate">{t(item.labelKey)}</span>
            </Link>
          );
        })}
      </nav>
      <div className="space-y-3 border-t border-white/10 p-4">
        <LanguageSwitcher variant="dark" className="w-full [&>select]:w-full" />
        {user ? (
          <>
            <div className="flex items-center gap-3 px-2 py-1">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-copper-500 text-sm font-bold text-white">{user.name?.charAt(0).toUpperCase()}</span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{user.name}</span>
                <span className="block truncate text-xs text-sand-200/75" dir="ltr">{user.email}</span>
              </span>
            </div>
            <button onClick={logout} className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-semibold text-red-200 transition hover:bg-white/10 hover:text-red-100">
              <LogOut size={18} aria-hidden className="rtl:-scale-x-100" />{t('logout')}
            </button>
          </>
        ) : (
          <Link href="/login" className="flex min-h-[44px] items-center gap-3 rounded-lg bg-copper-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-copper-600">
            <User size={18} aria-hidden />{t('signIn')}
          </Link>
        )}
      </div>
    </aside>
  );
}
