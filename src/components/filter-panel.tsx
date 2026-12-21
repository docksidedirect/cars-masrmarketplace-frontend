import React from 'react';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/i18n/LanguageContext';
import { X } from 'lucide-react';

interface FilterPanelProps {
  filters: any;
  onChange: (filters: any) => void;
  onClose: () => void;
  filterOptions: any;
}

export function FilterPanel({ filters, onChange, onClose, filterOptions }: FilterPanelProps) {
  const { t, enumLabel } = useLanguage();

  const listingTypes = [
    { value: 'all', label: t('allTypes') },
    { value: 'RENT', label: enumLabel('RENT') },
    { value: 'SALE', label: enumLabel('SALE') },
    { value: 'BOTH', label: enumLabel('BOTH') },
  ];

  const conditions = [
    { value: '', label: t('allConditions') },
    { value: 'NEW', label: enumLabel('NEW') },
    { value: 'USED', label: enumLabel('USED') },
    { value: 'CERTIFIED', label: enumLabel('CERTIFIED') },
  ];

  const sortOptions = [
    { value: 'newest', label: t('sortNewest') },
    { value: 'price_asc', label: t('sortPriceAsc') },
    { value: 'price_desc', label: t('sortPriceDesc') },
    { value: 'year_desc', label: t('sortYear') },
  ];

  return (
    <div className="animate-fade-in rounded-xl border border-stone-200 bg-white p-4 shadow-card sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="font-bold text-ink">{t('filters')}</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('close')}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-stone-600 transition hover:bg-sand-100 hover:text-ink"
        >
          <X size={18} aria-hidden />
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          label={t('listingType')}
          options={listingTypes}
          value={filters.listingType || 'all'}
          onChange={(e) => onChange({ ...filters, listingType: e.target.value })}
        />
        <Select
          label={t('condition')}
          options={conditions}
          value={filters.condition || ''}
          onChange={(e) => onChange({ ...filters, condition: e.target.value })}
        />
        <Select
          label={t('fuelType')}
          options={[
            { value: '', label: t('allFuels') },
            ...(filterOptions.fuelTypes || []).map((fuel: string) => ({ value: fuel, label: enumLabel(fuel) })),
          ]}
          value={filters.fuelType || ''}
          onChange={(e) => onChange({ ...filters, fuelType: e.target.value })}
        />
        <Select
          label={t('transmission')}
          options={[
            { value: '', label: t('all') },
            ...(filterOptions.transmissions || []).map((transmission: string) => ({
              value: transmission,
              label: enumLabel(transmission),
            })),
          ]}
          value={filters.transmission || ''}
          onChange={(e) => onChange({ ...filters, transmission: e.target.value })}
        />
        <Select
          label={t('category')}
          options={[
            { value: '', label: t('allCategories') },
            ...(filterOptions.categories || []).map((c: any) => ({ value: c.id, label: c.name })),
          ]}
          value={filters.categoryId || ''}
          onChange={(e) => onChange({ ...filters, categoryId: e.target.value })}
        />
        <Select
          label={t('year')}
          options={[
            { value: '', label: t('allYears') },
            ...(filterOptions.years || []).map((y: number) => ({ value: String(y), label: String(y) })),
          ]}
          value={filters.year || ''}
          onChange={(e) => onChange({ ...filters, year: e.target.value })}
        />
        <Select
          label={t('sortBy')}
          options={sortOptions}
          value={filters.sortBy || 'newest'}
          onChange={(e) => onChange({ ...filters, sortBy: e.target.value })}
        />
        <div className="flex items-end">
          <Button variant="ghost" className="min-h-[44px] w-full" onClick={() => onChange({})}>
            {t('resetFilters')}
          </Button>
        </div>
      </div>
    </div>
  );
}
