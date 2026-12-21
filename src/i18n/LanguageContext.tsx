import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { intlLocales, locales, translations, type Locale, type TranslationKey } from './translations';

export type { Locale, TranslationKey };
export const LOCALE_STORAGE_KEY = 'masr-locale';

const enumKeys: Record<string, TranslationKey> = {
  RENT: 'listingRent', SALE: 'listingSale', BOTH: 'listingBoth',
  NEW: 'conditionNew', USED: 'conditionUsed', CERTIFIED: 'conditionCertified',
  AVAILABLE: 'statusAvailable', RESERVED: 'statusReserved', SOLD: 'statusSold',
  RENTED: 'statusRented', MAINTENANCE: 'statusMaintenance', UNAVAILABLE: 'statusUnavailable',
  PENDING: 'statusPending', CONFIRMED: 'statusConfirmed', ACTIVE: 'statusActive',
  COMPLETED: 'statusCompleted', CANCELLED: 'statusCancelled', REFUNDED: 'statusRefunded',
  READ: 'statusRead', REPLIED: 'statusReplied', CLOSED: 'statusClosed',
  USER: 'roleUser', MANAGER: 'roleManager', ADMIN: 'roleAdmin',
  GASOLINE: 'fuelGasoline', PETROL: 'fuelGasoline', DIESEL: 'fuelDiesel',
  ELECTRIC: 'fuelElectric', HYBRID: 'fuelHybrid',
  AUTOMATIC: 'transAutomatic', AUTO: 'transAutomatic', MANUAL: 'transManual', CVT: 'transCvt',
};
// Inquiry status NEW means "new inquiry", car condition NEW means "new car" — same word in most
// languages, but Arabic differs (جديدة works for both here), so one key is safe. Kept explicit:
const inquiryNewKey: TranslationKey = 'statusNew';

interface LanguageContextValue {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  setLocale: (l: Locale) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  enumLabel: (value?: string | null, kind?: 'inquiry') => string;
  formatCurrency: (amount: number) => string;
  formatDate: (date: string | Date) => string;
  formatDateTime: (date: string | Date) => string;
  formatNumber: (num: number) => string;
  formatMileage: (mileage?: string | number | null) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function detectLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  if (saved && (locales as readonly string[]).includes(saved)) return saved as Locale;
  const nav = window.navigator.language?.slice(0, 2).toLowerCase();
  if (nav && (locales as readonly string[]).includes(nav)) return nav as Locale;
  return 'en';
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en');

  useEffect(() => { setLocaleState(detectLocale()); }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try { window.localStorage.setItem(LOCALE_STORAGE_KEY, l); } catch { /* private mode */ }
  }, []);

  const value = useMemo<LanguageContextValue>(() => {
    const intl = intlLocales[locale];
    const t = (key: TranslationKey, vars?: Record<string, string | number>) => {
      let s = translations[locale][key] ?? translations.en[key] ?? key;
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
      return s;
    };
    return {
      locale,
      dir: locale === 'ar' ? 'rtl' : 'ltr',
      setLocale,
      t,
      enumLabel: (v, kind) => {
        if (!v) return '';
        const norm = String(v).trim().toUpperCase().replace(/[\s-]+/g, '_');
        if (kind === 'inquiry' && norm === 'NEW') return t(inquiryNewKey);
        const key = enumKeys[norm];
        return key ? t(key) : String(v); // user-entered values stay as entered
      },
      formatCurrency: (amount) => new Intl.NumberFormat(intl, {
        style: 'currency', currency: 'EGP', minimumFractionDigits: 0, maximumFractionDigits: 0,
      }).format(Number(amount) || 0),
      formatDate: (date) => new Intl.DateTimeFormat(intl, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(date)),
      formatDateTime: (date) => new Intl.DateTimeFormat(intl, {
        month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
      }).format(new Date(date)),
      formatNumber: (num) => new Intl.NumberFormat(intl, { notation: Math.abs(num) >= 10000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(num),
      formatMileage: (mileage) => {
        if (mileage === null || mileage === undefined || mileage === '') return '';
        const raw = String(mileage).trim();
        const numeric = raw.replace(/[^\d.]/g, '');
        // Only reformat plain numbers (optionally already suffixed with km); anything else is user text.
        if (/^[\d.,\s]+(km)?$/i.test(raw) && numeric) {
          return `${new Intl.NumberFormat(intl).format(Number(numeric))} ${t('km')}`;
        }
        return raw;
      },
    };
  }, [locale, setLocale]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
