import React, { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/i18n/LanguageContext';
import { Users, Gauge, Cog, Car, Tag, Calendar } from 'lucide-react';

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
  const { t, enumLabel, formatCurrency, formatMileage } = useLanguage();
  const [imageFailed, setImageFailed] = useState(false);
  const isRent = car.listingType === 'RENT' || car.listingType === 'BOTH';
  const isSale = car.listingType === 'SALE' || car.listingType === 'BOTH';
  const showImage = Boolean(car.imageUrl) && !imageFailed;

  return (
    <Link
      href={`/cars/${car.id}`}
      className="group block h-full rounded-xl"
      aria-label={`${car.make} ${car.model} ${car.year}`}
    >
      <Card className="flex h-full flex-col overflow-hidden rounded-xl border-stone-200 bg-white shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-lift">
        <div className="relative aspect-[16/10] overflow-hidden bg-sand-100">
          {showImage ? (
            <img
              src={car.imageUrl}
              alt={`${car.make} ${car.model}`}
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-stone-400">
              <Car size={44} aria-hidden />
              <span className="text-sm">{t('noImage')}</span>
            </div>
          )}
          <div className="absolute start-3 top-3 flex max-w-[60%] flex-wrap gap-1.5">
            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-stone-800 shadow-card">
              {car.year}
            </span>
            <Badge variant="info" size="sm">{enumLabel(car.condition)}</Badge>
          </div>
          <div className="absolute end-3 top-3 flex flex-wrap justify-end gap-1.5">
            {isRent && (
              <Badge variant="success" size="sm">
                <Calendar size={10} aria-hidden /> {enumLabel('RENT')}
              </Badge>
            )}
            {isSale && (
              <Badge variant="warning" size="sm">
                <Tag size={10} aria-hidden /> {enumLabel('SALE')}
              </Badge>
            )}
          </div>
          {car.status !== 'AVAILABLE' && (
            <div className="absolute inset-0 flex items-center justify-center bg-ink/60">
              <span className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white">
                {enumLabel(car.status)}
              </span>
            </div>
          )}
        </div>
        <CardContent className="flex flex-1 flex-col p-5">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold text-ink">
              {car.make} {car.model}
            </h3>
            <p className="mt-0.5 text-sm text-stone-500">
              {enumLabel(car.fuelType || 'GASOLINE')} · {enumLabel(car.transmission || 'AUTOMATIC')}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            {isRent && car.pricePerDay ? (
              <p className="flex items-baseline gap-1">
                <span className="text-xl font-extrabold text-petrol-800">
                  {formatCurrency(Number(car.pricePerDay))}
                </span>
                <span className="text-xs font-medium text-stone-500">{t('perDay')}</span>
              </p>
            ) : null}
            {isSale && car.salePrice ? (
              <p className="flex items-baseline gap-1.5">
                <span className="text-xl font-extrabold text-copper-700">
                  {formatCurrency(Number(car.salePrice))}
                </span>
                <span className="text-xs font-medium text-stone-500">{t('buy')}</span>
              </p>
            ) : null}
          </div>

          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-stone-100 pt-4 text-[13px] text-stone-600 sm:text-sm">
            <span className="flex items-center gap-1.5">
              <Users size={15} aria-hidden className="shrink-0 text-petrol-700" />
              {t('seatsCount', { count: car.seats || 5 })}
            </span>
            <span className="flex items-center gap-1.5">
              <Cog size={15} aria-hidden className="shrink-0 text-petrol-700" />
              {enumLabel(car.transmission || 'AUTOMATIC')}
            </span>
            {car.mileage ? (
              <span className="flex min-w-0 items-center gap-1.5">
                <Gauge size={15} aria-hidden className="shrink-0 text-petrol-700" />
                <span className="truncate">{formatMileage(car.mileage)}</span>
              </span>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
