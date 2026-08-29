import React from 'react';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface FilterPanelProps {
  filters: any;
  onChange: (filters: any) => void;
  onClose: () => void;
  filterOptions: any;
}

export function FilterPanel({ filters, onChange, onClose, filterOptions }: FilterPanelProps) {
  const listingTypes = [
    { value: 'all', label: 'All Types' },
    { value: 'RENT', label: 'For Rent' },
    { value: 'SALE', label: 'For Sale' },
    { value: 'BOTH', label: 'Rent & Buy' },
  ];

  const conditions = [
    { value: '', label: 'All Conditions' },
    { value: 'NEW', label: 'New' },
    { value: 'USED', label: 'Used' },
    { value: 'CERTIFIED', label: 'Certified' },
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'year_desc', label: 'Year: Newest' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">Filters</h3>
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100"><X size={18} /></button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Select label="Listing Type" options={listingTypes} value={filters.listingType || 'all'}
          onChange={(e) => onChange({ ...filters, listingType: e.target.value })} />
        <Select label="Condition" options={conditions} value={filters.condition || ''}
          onChange={(e) => onChange({ ...filters, condition: e.target.value })} />
        <Select label="Fuel Type" options={[{ value: '', label: 'All Fuels' }, ...(filterOptions.fuelTypes || []).map((f: string) => ({ value: f, label: f }))]}
          value={filters.fuelType || ''} onChange={(e) => onChange({ ...filters, fuelType: e.target.value })} />
        <Select label="Transmission" options={[{ value: '', label: 'All' }, ...(filterOptions.transmissions || []).map((t: string) => ({ value: t, label: t }))]}
          value={filters.transmission || ''} onChange={(e) => onChange({ ...filters, transmission: e.target.value })} />
        <Select label="Category" options={[{ value: '', label: 'All Categories' }, ...(filterOptions.categories || []).map((c: any) => ({ value: c.id, label: c.name }))]}
          value={filters.categoryId || ''} onChange={(e) => onChange({ ...filters, categoryId: e.target.value })} />
        <Select label="Year" options={[{ value: '', label: 'All Years' }, ...(filterOptions.years || []).map((y: number) => ({ value: String(y), label: String(y) }))]}
          value={filters.year || ''} onChange={(e) => onChange({ ...filters, year: e.target.value })} />
        <Select label="Sort By" options={sortOptions} value={filters.sortBy || 'newest'}
          onChange={(e) => onChange({ ...filters, sortBy: e.target.value })} />
        <div className="flex items-end">
          <Button variant="ghost" className="w-full" onClick={() => onChange({})}>Reset Filters</Button>
        </div>
      </div>
    </div>
  );
}
