import React from 'react';
import Link from 'next/link';
import { Car } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTenant } from '@/hooks/useTenant';
import { useLanguage } from '@/i18n/LanguageContext';
import { LanguageSwitcher } from '@/components/language-switcher';

export function Footer() {
  const { user } = useAuth();
  const { tenant } = useTenant();
  const { t } = useLanguage();
  const name = tenant?.name || 'CarMaster Pro';
  return (
    <footer className="mt-14 border-t border-stone-200 bg-petrol-950 text-sand-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
        <div className="space-y-3">
          <p className="flex items-center gap-2 text-lg font-extrabold text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-copper-500"><Car size={18} aria-hidden /></span>{name}
          </p>
          <p className="max-w-sm text-sm leading-relaxed text-sand-200/85">{tenant?.description || t('footerTagline')}</p>
          {(tenant?.contactEmail || tenant?.contactPhone || tenant?.address) && (
            <div className="space-y-1 text-sm text-sand-200/85">
              {tenant.contactEmail && <p dir="ltr" className="text-start">{tenant.contactEmail}</p>}
              {tenant.contactPhone && <p dir="ltr" className="text-start">{tenant.contactPhone}</p>}
              {tenant.address && <p>{tenant.address}</p>}
            </div>
          )}
        </div>
        <nav aria-label={t('footerExplore')} className="space-y-2">
          <p className="text-sm font-bold uppercase tracking-wider text-copper-100">{t('footerExplore')}</p>
          <Link href="/" className="block min-h-[36px] py-1 text-sm hover:text-white">{t('home')}</Link>
          <Link href="/cars" className="block min-h-[36px] py-1 text-sm hover:text-white">{t('browse')}</Link>
        </nav>
        <div className="space-y-3">
          <p className="text-sm font-bold uppercase tracking-wider text-copper-100">{t('footerAccount')}</p>
          {user
            ? <Link href="/dashboard" className="block min-h-[36px] py-1 text-sm hover:text-white">{t('myActivity')}</Link>
            : <><Link href="/login" className="block min-h-[36px] py-1 text-sm hover:text-white">{t('signIn')}</Link>
              <Link href="/register" className="block min-h-[36px] py-1 text-sm hover:text-white">{t('createAccount')}</Link></>}
          <LanguageSwitcher variant="dark" />
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-sand-200/70">
        {t('footerRights', { year: new Date().getFullYear(), name })}
      </div>
    </footer>
  );
}
