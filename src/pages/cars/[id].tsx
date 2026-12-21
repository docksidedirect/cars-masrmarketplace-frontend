import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/i18n/LanguageContext';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PaypalButton } from '@/components/paypal-button';
import { InquiryForm } from '@/components/inquiry-form';
import { ImageGallery } from '@/components/image-gallery';
import { Tabs, TabList, TabTrigger, TabContent } from '@/components/ui/tabs';
import {
  Calendar,
  Users,
  Cog,
  Fuel,
  ArrowLeft,
  ShieldCheck,
  Clock,
  MapPin,
  Check,
  Tag,
} from 'lucide-react';

export default function CarDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const { t, enumLabel, formatCurrency, formatDate, formatMileage } = useLanguage();
  const [car, setCar] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bookingStep, setBookingStep] = useState<'select' | 'pay'>('select');
  const [buyStep, setBuyStep] = useState<'details' | 'pay'>('details');
  const [totalDays, setTotalDays] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    if (!id) return;
    apiFetch(`/api/cars/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setCar(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (startDate && endDate && car?.pricePerDay) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const days = Math.max(
        1,
        Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)),
      );
      setTotalDays(days);
      setTotalPrice(days * Number(car.pricePerDay));
    }
  }, [startDate, endDate, car]);

  const handleRentProceed = () => {
    if (!startDate || !endDate) return;
    if (!user) {
      router.push('/login');
      return;
    }
    setBookingStep('pay');
  };

  const handleBuyProceed = () => {
    if (!user) {
      router.push('/login');
      return;
    }
    setBuyStep('pay');
  };

  const handleRentSuccess = async (details: any) => {
    await apiFetch('/api/bookings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({
        carId: car.id,
        startDate,
        endDate,
        totalPrice,
        paypalOrderId: details.id,
      }),
    });
    router.push('/dashboard');
  };

  const handleBuySuccess = async (details: any) => {
    await apiFetch('/api/transactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({
        carId: car.id,
        type: 'SALE',
        amount: Number(car.salePrice),
        paypalOrderId: details.id,
      }),
    });
    router.push('/dashboard');
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label={t('loading')}>
        <Head>
          <title>{t('browseTitle')} — CarMaster Pro</title>
        </Head>
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-stone-200 border-t-petrol-700" />
      </div>
    );
  }

  if (!car) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white px-4 py-16 text-center shadow-card sm:py-20">
        <Head>
          <title>{t('browseTitle')} — CarMaster Pro</title>
        </Head>
        <p className="text-lg font-semibold text-stone-600">{t('carNotFound')}</p>
        <Button
          variant="outline"
          className="mt-5 min-h-[44px]"
          onClick={() => router.push('/cars')}
        >
          {t('browseCars')}
        </Button>
      </div>
    );
  }

  const isRent = car.listingType === 'RENT' || car.listingType === 'BOTH';
  const isSale = car.listingType === 'SALE' || car.listingType === 'BOTH';
  const features = car.features
    ? car.features
        .split(',')
        .map((f: string) => f.trim())
        .filter(Boolean)
    : [];
  const galleryImages =
    car.images?.length > 0
      ? car.images
      : car.imageUrl
        ? [{ url: car.imageUrl, isPrimary: true }]
        : [];
  const mileageLabel = formatMileage(car.mileage) || t('lowMileage');

  const specTiles = [
    {
      icon: Users,
      label: t('seatsCount', { count: car.seats || 5 }),
      sub: t('passengers'),
    },
    {
      icon: Cog,
      label: enumLabel(car.transmission || 'AUTOMATIC'),
      sub: t('transmission'),
    },
    {
      icon: Fuel,
      label: enumLabel(car.fuelType || 'GASOLINE'),
      sub: t('fuelType'),
    },
  ];

  const detailRows = [
    car.mileage ? { label: t('mileage'), value: formatMileage(car.mileage) } : null,
    car.engineSize ? { label: t('engine'), value: car.engineSize } : null,
    car.color ? { label: t('color'), value: car.color } : null,
    car.vin ? { label: t('vin'), value: car.vin } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  const trustItems = [
    { icon: ShieldCheck, label: t('insuranceIncluded') },
    { icon: Clock, label: t('support247') },
    { icon: MapPin, label: t('freePickup') },
    { icon: Check, label: t('inspected') },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 sm:space-y-8">
      <Head>
        <title>{`${car.make} ${car.model} — CarMaster Pro`}</title>
      </Head>

      <button
        type="button"
        onClick={() => router.push('/cars')}
        className="flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-sm font-medium text-stone-500 transition hover:bg-sand-100 hover:text-ink"
      >
        <ArrowLeft size={16} aria-hidden className="rtl:-scale-x-100" /> {t('backToCars')}
      </button>

      <div>
        <h1 className="page-title">
          {car.make} {car.model}
        </h1>
        <p className="page-subtitle">
          {car.year} · {mileageLabel} · {enumLabel(car.condition)}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        {/* Left column */}
        <div className="min-w-0 space-y-6 lg:col-span-3">
          <ImageGallery images={galleryImages} alt={`${car.make} ${car.model}`} />

          <div className="flex flex-wrap gap-2">
            {isRent && (
              <Badge variant="success" size="md">
                <Calendar size={12} aria-hidden /> {t('availableForRent')}
              </Badge>
            )}
            {isSale && (
              <Badge variant="warning" size="md">
                <Tag size={12} aria-hidden /> {t('availableForPurchase')}
              </Badge>
            )}
            <Badge variant="info" size="md">
              {enumLabel(car.condition)}
            </Badge>
            <Badge variant="outline" size="md">
              {car.year}
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {specTiles.map((s) => (
              <div
                key={s.sub}
                className="min-w-0 rounded-xl border border-stone-200 bg-white p-3 text-center shadow-card sm:p-4"
              >
                <s.icon size={20} aria-hidden className="mx-auto mb-2 text-petrol-700" />
                <p className="break-words text-xs font-bold text-ink sm:text-sm">{s.label}</p>
                <p className="mt-0.5 break-words text-[11px] text-stone-500 sm:text-xs">{s.sub}</p>
              </div>
            ))}
          </div>

          <Tabs defaultValue="overview">
            <TabList>
              <TabTrigger value="overview">{t('overview')}</TabTrigger>
              <TabTrigger value="features">{t('features')}</TabTrigger>
              <TabTrigger value="inquiry">{t('inquiry')}</TabTrigger>
            </TabList>

            <TabContent value="overview">
              <div className="space-y-4 pt-5">
                <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                  {t('aboutCar')}
                </h2>
                {car.description ? (
                  <p className="leading-relaxed text-stone-600">{car.description}</p>
                ) : null}
                {car.location && (
                  <p className="flex items-center gap-1.5 text-sm text-stone-500">
                    <MapPin size={14} aria-hidden className="shrink-0 text-petrol-700" />
                    {car.location}
                  </p>
                )}
                {detailRows.length > 0 && (
                  <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {detailRows.map((row) => (
                      <div
                        key={row.label}
                        className="rounded-xl border border-stone-200 bg-white p-4 shadow-card"
                      >
                        <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                          {row.label}
                        </dt>
                        <dd className="mt-1 break-words font-semibold text-ink">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </TabContent>

            <TabContent value="features">
              <div className="pt-5">
                <h2 className="mb-4 text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                  {t('featuresOptions')}
                </h2>
                {features.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {features.map((f: string, i: number) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white p-3 shadow-card"
                      >
                        <Check size={16} aria-hidden className="shrink-0 text-petrol-700" />
                        <span className="min-w-0 break-words text-sm text-stone-700">{f}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-stone-500">{t('noFeatures')}</p>
                )}
              </div>
            </TabContent>

            <TabContent value="inquiry">
              <div className="pt-5">
                <h2 className="mb-4 text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                  {t('sendInquiry')}
                </h2>
                <InquiryForm carId={car.id} />
              </div>
            </TabContent>
          </Tabs>
        </div>

        {/* Booking / purchase panel */}
        <div className="min-w-0 lg:col-span-2">
          <div className="space-y-4 lg:sticky lg:top-8">
            <Card className="rounded-xl border-stone-200 shadow-card">
              <CardContent className="space-y-6 p-5 sm:p-6">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                    {car.make} {car.model}
                  </h2>
                  <p className="mt-1 text-sm text-stone-500">
                    {car.year} · {mileageLabel} · {enumLabel(car.condition)}
                  </p>
                </div>

                {/* Rent section */}
                {isRent && car.pricePerDay ? (
                  <div className="rounded-xl border border-petrol-100 bg-petrol-50 p-4">
                    <div className="flex flex-wrap items-baseline gap-1.5">
                      <Calendar size={18} aria-hidden className="self-center text-petrol-700" />
                      <span className="text-2xl font-extrabold text-petrol-800">
                        {formatCurrency(Number(car.pricePerDay))}
                      </span>
                      <span className="text-sm text-stone-500">{t('perDay')}</span>
                    </div>
                    {bookingStep === 'select' ? (
                      <div className="mt-3 space-y-3">
                        <Input
                          label={t('pickupDate')}
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          min={new Date().toISOString().split('T')[0]}
                        />
                        <Input
                          label={t('dropoffDate')}
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          min={startDate || new Date().toISOString().split('T')[0]}
                        />
                        {totalDays > 0 && (
                          <div className="space-y-1 rounded-lg border border-petrol-100 bg-white p-3 text-sm">
                            <div className="flex flex-wrap justify-between gap-2">
                              <span className="text-stone-600">
                                {formatCurrency(Number(car.pricePerDay))} ×{' '}
                                {t('daysCount', { count: totalDays })}
                              </span>
                              <span className="font-medium">
                                {formatCurrency(Number(car.pricePerDay) * totalDays)}
                              </span>
                            </div>
                            <div className="flex flex-wrap justify-between gap-2 border-t border-stone-100 pt-1 text-lg font-extrabold">
                              <span>{t('totalLabel')}</span>
                              <span className="text-petrol-800">{formatCurrency(totalPrice)}</span>
                            </div>
                          </div>
                        )}
                        <Button
                          className="min-h-[44px] w-full"
                          onClick={handleRentProceed}
                          disabled={!startDate || !endDate}
                        >
                          {user ? t('rentNow') : t('loginToRent')}
                        </Button>
                      </div>
                    ) : (
                      <div className="mt-3 space-y-3">
                        <div className="space-y-1 rounded-lg border border-petrol-100 bg-white p-3 text-sm">
                          <p className="text-stone-600">
                            {car.make} {car.model}
                          </p>
                          <p className="text-stone-600">
                            {formatDate(startDate)} – {formatDate(endDate)}
                          </p>
                          <p className="text-xl font-extrabold text-petrol-800">
                            {formatCurrency(totalPrice)}
                          </p>
                        </div>
                        <PaypalButton
                          amount={totalPrice.toFixed(2)}
                          onSuccess={handleRentSuccess}
                        />
                        <Button
                          variant="ghost"
                          className="min-h-[44px] w-full"
                          onClick={() => setBookingStep('select')}
                        >
                          {t('back')}
                        </Button>
                      </div>
                    )}
                  </div>
                ) : null}

                {/* Buy section */}
                {isSale && car.salePrice ? (
                  <div className="rounded-xl border border-copper-100 bg-copper-50 p-4">
                    <div className="flex flex-wrap items-baseline gap-1.5">
                      <Tag size={18} aria-hidden className="self-center text-copper-600" />
                      <span className="text-2xl font-extrabold text-copper-700">
                        {formatCurrency(Number(car.salePrice))}
                      </span>
                      <span className="text-sm text-stone-500">{t('purchase')}</span>
                    </div>
                    {buyStep === 'details' ? (
                      <div className="mt-3 space-y-3">
                        <div className="space-y-1 rounded-lg border border-copper-100 bg-white p-3 text-sm">
                          <p className="text-stone-600">
                            {car.make} {car.model} ({car.year})
                          </p>
                          <p className="text-stone-600">
                            {enumLabel(car.condition)} · {formatMileage(car.mileage) || t('unknown')}
                          </p>
                          <p className="text-xl font-extrabold text-copper-700">
                            {formatCurrency(Number(car.salePrice))}
                          </p>
                        </div>
                        <Button
                          className="min-h-[44px] w-full bg-copper-600 hover:bg-copper-700"
                          onClick={handleBuyProceed}
                        >
                          {user ? t('buyNow') : t('loginToBuy')}
                        </Button>
                      </div>
                    ) : (
                      <div className="mt-3 space-y-3">
                        <div className="space-y-1 rounded-lg border border-copper-100 bg-white p-3 text-sm">
                          <p className="text-stone-600">
                            {car.make} {car.model}
                          </p>
                          <p className="text-xl font-extrabold text-copper-700">
                            {formatCurrency(Number(car.salePrice))}
                          </p>
                        </div>
                        <PaypalButton
                          amount={Number(car.salePrice).toFixed(2)}
                          onSuccess={handleBuySuccess}
                        />
                        <Button
                          variant="ghost"
                          className="min-h-[44px] w-full"
                          onClick={() => setBuyStep('details')}
                        >
                          {t('back')}
                        </Button>
                      </div>
                    )}
                  </div>
                ) : null}

                <div className="grid grid-cols-2 gap-3 text-xs text-stone-500">
                  {trustItems.map((item) => (
                    <span key={item.label} className="flex items-center gap-1.5">
                      <item.icon size={14} aria-hidden className="shrink-0 text-petrol-700" />
                      {item.label}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
