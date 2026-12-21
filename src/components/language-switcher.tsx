import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { localeNames, locales, type Locale } from '@/i18n/translations';
import { cn } from '@/lib/utils';

export function LanguageSwitcher({ variant = 'light', className }: { variant?: 'light' | 'dark'; className?: string }) {
  const { locale, setLocale, t } = useLanguage();
  return (
    <label className={cn('relative inline-flex items-center', className)}>
      <span className="sr-only">{t('selectLanguage')}</span>
      <Globe size={16} aria-hidden className={cn('pointer-events-none absolute start-3', variant === 'dark' ? 'text-sand-200' : 'text-stone-500')} />
      <select
        aria-label={t('selectLanguage')}
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        className={cn(
          'min-h-[44px] cursor-pointer appearance-none rounded-lg border py-2 pe-3 ps-9 text-sm font-medium',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-copper-500 focus-visible:ring-offset-1',
          variant === 'dark'
            ? 'border-white/25 bg-white/10 text-white [&>option]:text-stone-900'
            : 'border-stone-300 bg-white text-stone-800 hover:border-stone-400',
        )}
      >
        {locales.map((l) => (
          <option key={l} value={l}>{localeNames[l]}</option>
        ))}
      </select>
    </label>
  );
}
