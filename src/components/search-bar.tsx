import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/i18n/LanguageContext';
import { Search, SlidersHorizontal } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string) => void;
  onToggleFilters?: () => void;
  placeholder?: string;
  showFilters?: boolean;
  filtersExpanded?: boolean;
}

export function SearchBar({
  onSearch,
  onToggleFilters,
  placeholder,
  showFilters = true,
  filtersExpanded,
}: SearchBarProps) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const effectivePlaceholder = placeholder ?? t('searchDefaultPlaceholder');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <form onSubmit={handleSubmit} role="search" className="flex w-full flex-wrap gap-2 sm:flex-nowrap">
      <div className="relative min-w-0 flex-1 basis-full sm:basis-auto">
        <Search
          size={18}
          aria-hidden
          className="pointer-events-none absolute start-4 top-1/2 z-10 -translate-y-1/2 text-stone-400"
        />
        <Input
          type="text"
          aria-label={t('search')}
          placeholder={effectivePlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-12 rounded-xl border-stone-200 bg-white ps-11 shadow-card focus:border-petrol-700 focus:ring-petrol-700/20"
        />
      </div>
      {showFilters && onToggleFilters && (
        <Button
          type="button"
          variant="secondary"
          aria-label={t('toggleFilters')}
          aria-expanded={filtersExpanded}
          className="h-12 min-h-[44px] min-w-[44px] shrink-0 px-4"
          onClick={onToggleFilters}
        >
          <SlidersHorizontal size={18} aria-hidden />
          <span className="sm:hidden">{t('filters')}</span>
        </Button>
      )}
      <Button
        type="submit"
        className="h-12 min-h-[44px] flex-1 rounded-xl bg-copper-600 px-6 hover:bg-copper-700 sm:flex-none"
      >
        {t('search')}
      </Button>
    </form>
  );
}
