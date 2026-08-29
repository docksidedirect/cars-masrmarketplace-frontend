import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, SlidersHorizontal } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string) => void;
  onToggleFilters?: () => void;
  placeholder?: string;
  showFilters?: boolean;
}

export function SearchBar({ onSearch, onToggleFilters, placeholder = 'Search cars...', showFilters = true }: SearchBarProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 w-full">
      <div className="relative flex-1">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <Input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-11 py-3 h-12 rounded-xl border-gray-200 focus:border-[var(--tenant-color)] focus:ring-[var(--tenant-color)]/20"
        />
      </div>
      {showFilters && onToggleFilters && (
        <Button type="button" variant="secondary" className="h-12 px-4" onClick={onToggleFilters}>
          <SlidersHorizontal size={18} />
        </Button>
      )}
      <Button type="submit" className="h-12 px-6 rounded-xl" style={{ backgroundColor: 'var(--tenant-color)' }}>
        Search
      </Button>
    </form>
  );
}
