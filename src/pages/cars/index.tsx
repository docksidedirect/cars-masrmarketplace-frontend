import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useLanguage } from '@/i18n/LanguageContext';
import { apiFetch } from '@/lib/api';
import { CarCard } from '@/components/car-card';
import { SearchBar } from '@/components/search-bar';
import { FilterPanel } from '@/components/filter-panel';
import { Button } from '@/components/ui/button';
import { Car } from 'lucide-react';

export default function CarsPage() {
  const router = useRouter();
  const { t, formatNumber } = useLanguage();
  const { search } = router.query;
  const [cars, setCars] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<any>({});
  const [filterOptions, setFilterOptions] = useState<any>({});
  const [page, setPage] = useState(0);
  const take = 12;

  useEffect(() => {
    if (search) setFilters((f: any) => ({ ...f, search }));
  }, [search]);

  useEffect(() => {
    setLoading(true);
    const query = new URLSearchParams({ ...filters, skip: String(page * take), take: String(take) }).toString();
    apiFetch(`/api/cars?${query}`)
      .then((r) => r.json())
      .then((data) => { setCars(data.cars || []); setTotal(data.total || 0); setLoading(false); })
      .catch(() => setLoading(false));
  }, [filters, page]);

  useEffect(() => {
    apiFetch('/api/cars/filters').then((r) => r.json()).then(setFilterOptions);
  }, []);

  const handleSearch = (query: string) => {
    setPage(0);
    setFilters((f: any) => ({ ...f, search: query || undefined }));
  };

  return (
    <div className="space-y-6">
      <Head>
        <title>{t('browseTitle')} — CarMaster Pro</title>
      </Head>

      <div>
        <h1 className="page-title">{t('browseTitle')}</h1>
        <p className="page-subtitle">
          {t('vehiclesAvailable', { count: formatNumber(total) })}
        </p>
      </div>

      <SearchBar
        onSearch={handleSearch}
        onToggleFilters={() => setShowFilters(!showFilters)}
        filtersExpanded={showFilters}
        placeholder={t('searchCarsPlaceholder')}
      />

      {showFilters && (
        <FilterPanel
          filters={filters}
          onChange={(f) => { setPage(0); setFilters(f); }}
          onClose={() => setShowFilters(false)}
          filterOptions={filterOptions}
        />
      )}

      {loading ? (
        <div
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          role="status"
          aria-label={t('loading')}
        >
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-96 animate-pulse rounded-xl bg-sand-100" />
          ))}
        </div>
      ) : cars.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white px-4 py-16 text-center shadow-card sm:py-20">
          <Car size={48} aria-hidden className="mx-auto mb-4 text-stone-300" />
          <h2 className="text-lg font-bold text-ink">{t('noVehicles')}</h2>
          <p className="mt-1 text-stone-500">{t('noVehiclesHint')}</p>
          <Button
            variant="outline"
            className="mt-5 min-h-[44px]"
            onClick={() => { setPage(0); setFilters({}); }}
          >
            {t('clearFilters')}
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cars.map((car: any) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-6 sm:gap-4">
            <Button
              variant="outline"
              className="min-h-[44px]"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
            >
              {t('previous')}
            </Button>
            <span className="text-sm text-stone-500">
              {t('pageOf', {
                page: formatNumber(page + 1),
                pages: formatNumber(Math.ceil(total / take)),
              })}
            </span>
            <Button
              variant="outline"
              className="min-h-[44px]"
              disabled={(page + 1) * take >= total}
              onClick={() => setPage((p) => p + 1)}
            >
              {t('next')}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
