import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { CarCard } from '@/components/car-card';
import { SearchBar } from '@/components/search-bar';
import { FilterPanel } from '@/components/filter-panel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Car, SlidersHorizontal, Grid3X3, List } from 'lucide-react';

export default function CarsPage() {
  const router = useRouter();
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
    fetch(`/api/cars?${query}`)
      .then((r) => r.json())
      .then((data) => { setCars(data.cars || []); setTotal(data.total || 0); setLoading(false); })
      .catch(() => setLoading(false));
  }, [filters, page]);

  useEffect(() => {
    fetch('/api/cars/filters').then((r) => r.json()).then(setFilterOptions);
  }, []);

  const handleSearch = (query: string) => {
    setPage(0);
    setFilters((f: any) => ({ ...f, search: query || undefined }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Browse Vehicles</h1>
        <p className="text-gray-500 mt-1">{total} vehicles available</p>
      </div>

      <SearchBar onSearch={handleSearch} onToggleFilters={() => setShowFilters(!showFilters)} placeholder="Search by make, model, or keyword..." />

      {showFilters && <FilterPanel filters={filters} onChange={(f) => { setPage(0); setFilters(f); }} onClose={() => setShowFilters(false)} filterOptions={filterOptions} />}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map((i) => <div key={i} className="h-96 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : cars.length === 0 ? (
        <div className="text-center py-20">
          <Car size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900">No vehicles found</h3>
          <p className="text-gray-500 mt-1">Try adjusting your filters or search query.</p>
          <Button variant="outline" className="mt-4" onClick={() => setFilters({})}>Clear Filters</Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cars.map((car: any) => <CarCard key={car.id} car={car} />)}
          </div>
          <div className="flex items-center justify-center gap-4 pt-6">
            <Button variant="outline" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button>
            <span className="text-sm text-gray-500">Page {page + 1} of {Math.ceil(total / take)}</span>
            <Button variant="outline" disabled={(page + 1) * take >= total} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        </>
      )}
    </div>
  );
}
