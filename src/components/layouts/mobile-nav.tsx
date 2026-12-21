import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Car, LogOut, Menu, User, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { useLanguage } from '@/i18n/LanguageContext';
import { LanguageSwitcher } from '@/components/language-switcher';
import { buildNavItems, isNavActive } from './nav-items';

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { user, logout } = useAuth();
  const { tenant } = useTenant();
  const { t } = useLanguage();
  const navItems = buildNavItems(user);

  useEffect(() => { setOpen(false); }, [router.asPath]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open ]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex h-16 items-center gap-2 border-b border-stone-200 bg-white px-3 sm:px-4 lg:hidden">
        <Link href="/" className="flex min-w-0 flex-1 items-center gap-2 rounded-lg">
          {tenant?.logoUrl
            ? <img src={tenant.logoUrl} alt="" className="h-9 w-9 shrink-0 rounded-lg object-cover" />
            : <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-petrol-800 text-white"><Car size={18} aria-hidden /></span>}
          <span className="truncate font-extrabold text-petrol-900">{tenant?.name || 'CarMaster Pro'}</span>
        </Link>
        <LanguageSwitcher className="[&>select]:max-w-[8.5rem]" />
        <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? t('closeMenu') : t('openMenu')}
          className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-stone-800 transition hover:bg-sand-100">
          {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-sand-50 pt-16 lg:hidden">
          <nav aria-label={t('mainNav')} className="space-y-1 p-4">
            {navItems.map((item) => {
              const active = isNavActive(router.pathname, item.href);
              return (
                <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[48px] items-center gap-3 rounded-lg px-4 py-3 font-semibold transition ${active ? 'bg-petrol-800 text-white' : 'bg-white text-stone-800 shadow-card hover:bg-sand-100'}`}>
                  <item.icon size={20} aria-hidden className="shrink-0 rtl:-scale-x-100" />{t(item.labelKey)}
                </Link>
              );
            })}
            <div className="pt-3">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-4 py-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-copper-500 text-sm font-bold text-white">{user.name?.charAt(0).toUpperCase()}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-ink">{user.name}</span>
                      <span className="block truncate text-xs text-stone-500" dir="ltr">{user.email}</span>
                    </span>
                  </div>
                  <button onClick={logout} className="flex min-h-[48px] w-full items-center gap-3 rounded-lg bg-white px-4 py-3 font-semibold text-red-700 shadow-card">
                    <LogOut size={20} aria-hidden className="rtl:-scale-x-100" />{t('logout')}
                  </button>
                </>
              ) : (
                <Link href="/login" className="flex min-h-[48px] items-center gap-3 rounded-lg bg-copper-500 px-4 py-3 font-bold text-white">
                  <User size={20} aria-hidden />{t('signIn')}
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
