import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTenant } from '@/hooks/useTenant';
import { CarCard } from '@/components/car-card';
import { SearchBar } from '@/components/search-bar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Car, Shield, Clock, MapPin, ChevronRight, Star, Tag, DollarSign, Calendar } from 'lucide-react';

export default function HomePage() {
  const { tenant, loading: tenantLoading } = useTenant();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'rent' | 'sale'>('all');

  useEffect(() => {
    fetch('/api/cars?limit=8')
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
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-gray-200 border-t-[var(--tenant-color)] rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-16 -mx-4 lg:-mx-8">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white px-4 lg:px-8 py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--tenant-color)] rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-blue-500 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-sm">
            <Star size={14} className="text-yellow-400 fill-yellow-400" />
            Trusted by 10,000+ customers
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight">
            Buy, Sell & Rent with{' '}
            <span className="bg-gradient-to-r from-[var(--tenant-color)] to-blue-400 bg-clip-text text-transparent">
              {tenant?.name || 'CarMaster Pro'}
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Find your perfect car. Browse premium vehicles for sale or rent, book instantly, and drive with confidence.
          </p>
          <div className="max-w-xl mx-auto">
            <SearchBar onSearch={handleSearch} placeholder="Search Toyota, BMW, Tesla..." showFilters={false} />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-400">
            <span className="flex items-center gap-1.5"><Shield size={16} /> Secure Payment</span>
            <span className="flex items-center gap-1.5"><Clock size={16} /> Instant Booking</span>
            <span className="flex items-center gap-1.5"><MapPin size={16} /> Free Cancellation</span>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-4 lg:px-8 -mt-8">
        <div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[{ value: '100+', label: 'Vehicles' }, { value: '10K+', label: 'Happy Customers' }, { value: '4.9', label: 'Rating' }, { value: '24/7', label: 'Support' }].map((s) => (
            <div key={s.label} className="bg-white rounded-2xl p-6 text-center shadow-sm border border-gray-100">
              <p className="text-2xl lg:text-3xl font-bold text-gray-900">{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="px-4 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Why Choose Us</h2>
            <p className="text-gray-500 mt-2">Everything you need for a seamless car experience</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Car, title: 'Wide Selection', desc: 'From economy sedans to luxury SUVs, find the perfect car for any occasion.' },
              { icon: DollarSign, title: 'Buy or Rent', desc: 'Flexible options — purchase your dream car or rent for your next adventure.' },
              { icon: Shield, title: 'Secure Deals', desc: 'Pay safely with PayPal. All transactions encrypted and protected.' },
            ].map((f) => (
              <div key={f.title} className="group p-8 rounded-2xl bg-white border border-gray-100 hover:shadow-lg hover:border-[var(--tenant-color)]/20 transition-all duration-300">
                <div className="w-12 h-12 rounded-xl bg-[var(--tenant-color)]/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <f.icon size={24} style={{ color: 'var(--tenant-color)' }} />
                </div>
                <h3 className="font-semibold text-lg text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Cars */}
      <section className="px-4 lg:px-8 pb-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Featured Vehicles</h2>
              <p className="text-gray-500 mt-1">Hand-picked cars ready for you</p>
            </div>
            <div className="flex gap-2">
              {[{ key: 'all', label: 'All', icon: Car }, { key: 'rent', label: 'Rent', icon: Calendar }, { key: 'sale', label: 'Buy', icon: Tag }].map((t) => (
                <button key={t.key} onClick={() => setActiveTab(t.key as any)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    activeTab === t.key ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}>
                  <t.icon size={14} /> {t.label}
                </button>
              ))}
            </div>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3].map((i) => <div key={i} className="h-96 bg-gray-100 rounded-2xl animate-pulse" />)}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCars.slice(0, 6).map((car: any) => <CarCard key={car.id} car={car} />)}
              </div>
              <div className="mt-8 text-center">
                <Link href="/cars">
                  <Button variant="outline" rightIcon={<ChevronRight size={16} />}>View All Vehicles</Button>
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 lg:px-8 pb-8">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl p-8 lg:p-16 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 left-1/2 w-64 h-64 bg-[var(--tenant-color)] rounded-full blur-3xl" />
          </div>
          <div className="relative space-y-6">
            <h2 className="text-3xl lg:text-4xl font-bold">Ready to Find Your Car?</h2>
            <p className="text-gray-300 max-w-lg mx-auto">Join thousands of satisfied customers who trust us for buying, selling, and renting.</p>
            <Link href="/cars">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100 font-semibold px-8">Browse All Cars</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
