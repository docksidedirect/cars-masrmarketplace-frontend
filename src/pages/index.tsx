import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useTenant } from '@/hooks/useTenant';
import { useLanguage } from '@/i18n/LanguageContext';
import { apiFetch } from '@/lib/api';
import { CarCard } from '@/components/car-card';
import { SearchBar } from '@/components/search-bar';
import {
  Car,
  ShieldCheck,
  Clock,
  RotateCcw,
  ChevronRight,
  Star,
  Tag,
  KeyRound,
  Calendar,
  LayoutGrid,
} from 'lucide-react';

export default function HomePage() {
  const { tenant, loading: tenantLoading } = useTenant();
  const { t, formatNumber } = useLanguage();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'rent' | 'sale'>('all');

  useEffect(() => {
    apiFetch('/api/cars?limit=8')
      .then((r) => r.json())
      .then((data) => { setCars(data.cars || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleSearch = (query: string) => {
    window.location.href = `/cars?search=${encodeURIComponent(query)}`;
  };

  const filteredCars = cars.filter((car: any) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'rent') return car.listingType === 'RENT' || car.listingType === 'BOTH';
    if (activeTab === 'sale') return car.listingType === 'SALE' || car.listingType === 'BOTH';
    return true;
  });

  if (tenantLoading) return (
    <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label={t('loading')}>
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-stone-200 border-t-petrol-700" />
    </div>
  );

  const stats = [
    { value: `${formatNumber(100)}+`, label: t('statVehicles') },
    { value: `${formatNumber(10000)}+`, label: t('statCustomers') },
    { value: formatNumber(4.9), label: t('statRating') },
    { value: `${formatNumber(24)}/${formatNumber(7)}`, label: t('statSupport') },
  ];

  const features = [
    { icon: Car, title: t('featureSelectionTitle'), desc: t('featureSelectionDesc') },
    { icon: KeyRound, title: t('featureBuyRentTitle'), desc: t('featureBuyRentDesc') },
    { icon: ShieldCheck, title: t('featureSecureTitle'), desc: t('featureSecureDesc') },
  ];

  const tabs = [
    { key: 'all' as const, label: t('all'), icon: LayoutGrid },
    { key: 'rent' as const, label: t('rent'), icon: Calendar },
    { key: 'sale' as const, label: t('buy'), icon: Tag },
  ];

  return (
    <div className="space-y-12 sm:space-y-16">
      <Head>
        <title>{t('home')} — CarMaster Pro</title>
      </Head>

      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-petrol-900 px-4 py-12 text-white shadow-card sm:px-8 sm:py-16 lg:py-20">
        <div aria-hidden className="pointer-events-none absolute -end-16 -top-16 h-64 w-64 rounded-full border-[28px] border-petrol-800" />
        <div aria-hidden className="pointer-events-none absolute -bottom-20 -start-10 h-52 w-52 rounded-full border-[22px] border-copper-600/40" />
        <div className="relative mx-auto max-w-3xl space-y-6 text-center sm:space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-petrol-700 bg-petrol-800 px-4 py-2 text-sm text-sand-100">
            <Star size={14} aria-hidden className="fill-copper-500 text-copper-500" />
            {t('heroBadge')}
          </div>
          <h1 className="text-balance text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            {t('heroTitle', { name: tenant?.name || 'CarMaster Pro' })}
          </h1>
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-petrol-100 sm:text-xl">
            {t('heroSubtitle')}
          </p>
          <div className="mx-auto max-w-xl">
            <SearchBar onSearch={handleSearch} placeholder={t('heroSearchPlaceholder')} showFilters={false} />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-petrol-100">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={16} aria-hidden className="text-copper-500" /> {t('securePayment')}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock size={16} aria-hidden className="text-copper-500" /> {t('instantBooking')}
            </span>
            <span className="flex items-center gap-1.5">
              <RotateCcw size={16} aria-hidden className="text-copper-500" /> {t('freeCancellation')}
            </span>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section>
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-stone-200 bg-white p-5 text-center shadow-card sm:p-6"
            >
              <p className="text-2xl font-extrabold text-petrol-800 lg:text-3xl">{s.value}</p>
              <p className="mt-1 text-sm text-stone-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section>
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 text-center sm:mb-10">
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{t('whyTitle')}</h2>
            <p className="page-subtitle">{t('whySubtitle')}</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-stone-200 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-lift sm:p-8"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-petrol-50 text-petrol-800">
                  <f.icon size={24} aria-hidden />
                </div>
                <h3 className="mb-2 text-lg font-bold text-ink">{f.title}</h3>
                <p className="text-sm leading-relaxed text-stone-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Cars */}
      <section>
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                {t('featuredTitle')}
              </h2>
              <p className="page-subtitle">{t('featuredSubtitle')}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  aria-pressed={activeTab === tab.key}
                  className={`flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    activeTab === tab.key
                      ? 'bg-petrol-800 text-white shadow-card'
                      : 'border border-stone-200 bg-white text-stone-600 hover:border-petrol-700 hover:text-petrol-800'
                  }`}
                >
                  <tab.icon size={14} aria-hidden /> {tab.label}
                </button>
              ))}
            </div>
          </div>
          {loading ? (
            <div
              className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
              role="status"
              aria-label={t('loading')}
            >
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-96 animate-pulse rounded-xl bg-sand-100" />
              ))}
            </div>
          ) : filteredCars.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-white px-4 py-14 text-center shadow-card">
              <Car size={44} aria-hidden className="mx-auto mb-3 text-stone-300" />
              <p className="font-semibold text-stone-600">{t('noFeatured')}</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredCars.slice(0, 6).map((car: any) => (
                  <CarCard key={car.id} car={car} />
                ))}
              </div>
              <div className="mt-8 text-center">
                <Link
                  href="/cars"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-2.5 font-semibold text-stone-800 transition hover:border-petrol-700 hover:text-petrol-700"
                >
                  {t('viewAllVehicles')}
                  <ChevronRight size={16} aria-hidden className="rtl:-scale-x-100" />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* CTA */}
      <section>
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-2xl bg-petrol-900 p-8 text-center text-white shadow-card sm:p-12 lg:p-16">
          <div aria-hidden className="pointer-events-none absolute -end-14 -top-14 h-52 w-52 rounded-full border-[24px] border-petrol-800" />
          <div className="relative space-y-5">
            <h2 className="text-balance text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
              {t('ctaTitle')}
            </h2>
            <p className="mx-auto max-w-lg text-petrol-100">{t('ctaText')}</p>
            <Link
              href="/cars"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-copper-600 px-7 py-3.5 text-lg font-semibold text-white shadow-card transition hover:bg-copper-700"
            >
              {t('browseAllCars')}
              <ChevronRight size={18} aria-hidden className="rtl:-scale-x-100" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
