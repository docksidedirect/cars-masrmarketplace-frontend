import React from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { Users, Gauge, Fuel, Tag, DollarSign, Calendar } from 'lucide-react';

interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  pricePerDay?: number | null;
  salePrice?: number | null;
  listingType: string;
  condition: string;
  status: string;
  imageUrl?: string;
  seats?: number;
  transmission?: string;
  fuelType?: string;
  mileage?: string;
}

interface CarCardProps {
  car: Car;
}

export function CarCard({ car }: CarCardProps) {
  const isRent = car.listingType === 'RENT' || car.listingType === 'BOTH';
  const isSale = car.listingType === 'SALE' || car.listingType === 'BOTH';

  return (
    <Link href={`/cars/${car.id}`} className="block group">
      <Card className="overflow-hidden border-0 shadow-sm hover:shadow-xl transition-all duration-300 bg-white h-full card-hover">
        <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
          {car.imageUrl ? (
            <img src={car.imageUrl} alt={`${car.make} ${car.model}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300">
              <Fuel size={48} />
            </div>
          )}
          <div className="absolute top-3 left-3 flex gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm text-gray-800 shadow-sm">
              {car.year}
            </span>
            <Badge variant="info" size="sm">{car.condition}</Badge>
          </div>
          <div className="absolute top-3 right-3 flex gap-1">
            {isRent && <Badge variant="success" size="sm"><Calendar size={10} /> Rent</Badge>}
            {isSale && <Badge variant="warning" size="sm"><Tag size={10} /> Buy</Badge>}
          </div>
          {car.status !== 'AVAILABLE' && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[2px]">
              <span className="text-white font-semibold px-4 py-2 bg-red-500 rounded-full text-sm">
                {car.status === 'SOLD' ? 'Sold' : car.status === 'RENTED' ? 'Rented' : 'Unavailable'}
              </span>
            </div>
          )}
        </div>
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-bold text-gray-900 text-lg truncate">{car.make} {car.model}</h3>
              <p className="text-sm text-gray-500 mt-0.5">{car.fuelType || 'Gasoline'} · {car.transmission || 'Auto'}</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {isRent && car.pricePerDay && (
              <div className="flex items-center gap-1 text-sm">
                <Calendar size={14} style={{ color: 'var(--tenant-color)' }} />
                <span className="font-bold" style={{ color: 'var(--tenant-color)' }}>{formatCurrency(Number(car.pricePerDay))}</span>
                <span className="text-gray-400 text-xs">/day</span>
              </div>
            )}
            {isSale && car.salePrice && (
              <div className="flex items-center gap-1 text-sm">
                <DollarSign size={14} className="text-orange-500" />
                <span className="font-bold text-orange-600">{formatCurrency(Number(car.salePrice))}</span>
                <span className="text-gray-400 text-xs">buy</span>
              </div>
            )}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1.5"><Users size={15} />{car.seats || 5} seats</span>
            <span className="flex items-center gap-1.5"><Gauge size={15} />{car.transmission || 'Auto'}</span>
            {car.mileage && <span className="flex items-center gap-1.5"><Fuel size={15} />{car.mileage}</span>}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
