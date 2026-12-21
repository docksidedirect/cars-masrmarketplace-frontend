import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/i18n/LanguageContext';
import { apiFetch } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Car, CheckCircle, Clock, AlertCircle, ShoppingCart } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const { t, enumLabel, formatCurrency, formatDate } = useLanguage();
  const [bookings, setBookings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    Promise.all([
      apiFetch('/api/bookings/my', { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      apiFetch('/api/transactions/my', { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
    ]).then(([b, tx]) => { setBookings(b); setTransactions(tx); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const statusConfig: any = {
    CONFIRMED: { icon: CheckCircle, color: 'text-emerald-800', bg: 'bg-emerald-50 border-emerald-200' },
    PENDING: { icon: Clock, color: 'text-amber-800', bg: 'bg-amber-50 border-amber-200' },
    ACTIVE: { icon: Car, color: 'text-petrol-800', bg: 'bg-petrol-50 border-petrol-100' },
    COMPLETED: { icon: CheckCircle, color: 'text-stone-700', bg: 'bg-stone-100 border-stone-200' },
    CANCELLED: { icon: AlertCircle, color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
    REFUNDED: { icon: AlertCircle, color: 'text-copper-700', bg: 'bg-copper-50 border-copper-100' },
  };

  const renderStatus = (value: string) => {
    const status = statusConfig[value] || statusConfig.PENDING;
    const StatusIcon = status.icon;
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold ${status.bg} ${status.color}`}>
        <StatusIcon size={14} aria-hidden />{enumLabel(value)}
      </span>
    );
  };

  const carThumb = (car: any) => (
    <div className="h-36 w-full shrink-0 overflow-hidden rounded-lg bg-sand-100 sm:h-20 sm:w-28">
      {car?.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={car.imageUrl} alt={`${car?.make || ''} ${car?.model || ''}`.trim()} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-petrol-700"><Car size={24} aria-hidden /></div>
      )}
    </div>
  );

  return (
    <>
      <Head><title>{`${t('myActivity')} — CarMaster Pro`}</title></Head>
      <div className="mx-auto max-w-5xl space-y-8">
        <div>
          <h1 className="page-title">{t('myActivity')}</h1>
          <p className="page-subtitle">{t('activitySubtitle')}</p>
        </div>

        <section className="space-y-4">
          <h2 className="flex items-center gap-2.5 text-lg font-bold text-ink sm:text-xl">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-petrol-50 text-petrol-700"><Calendar size={18} aria-hidden /></span>
            {t('myRentals')}
          </h2>
          {loading ? (
            <div className="space-y-3" aria-busy="true">{[1, 2, 3].map(i => <div key={i} className="h-28 animate-pulse rounded-xl border border-stone-200 bg-sand-100" />)}</div>
          ) : bookings.length === 0 ? (
            <Card className="border-stone-200 shadow-card"><CardContent className="p-8 text-center sm:p-12">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sand-100 text-petrol-700"><Car size={28} aria-hidden /></div>
              <h3 className="text-lg font-bold text-ink">{t('noRentals')}</h3>
              <Link href="/cars" className="mt-4 inline-block"><Button>{t('browseCars')}</Button></Link>
            </CardContent></Card>
          ) : (
            <div className="space-y-3">
              {bookings.map((booking: any) => (
                <Card key={booking.id} className="border-stone-200 shadow-card transition-shadow hover:shadow-lift">
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      {carThumb(booking.car)}
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-lg font-bold text-ink">{booking.car?.make} {booking.car?.model}</h3>
                        <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-stone-600">
                          <Calendar size={14} aria-hidden className="shrink-0 text-copper-600" />
                          <span>{formatDate(booking.startDate)} – {formatDate(booking.endDate)}</span>
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-center">
                        {renderStatus(booking.status)}
                        <p className="text-lg font-extrabold text-petrol-800">{formatCurrency(Number(booking.totalPrice))}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="flex items-center gap-2.5 text-lg font-bold text-ink sm:text-xl">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-copper-50 text-copper-600"><ShoppingCart size={18} aria-hidden /></span>
            {t('myPurchases')}
          </h2>
          {loading ? (
            <div className="space-y-3" aria-busy="true">{[1, 2].map(i => <div key={i} className="h-28 animate-pulse rounded-xl border border-stone-200 bg-sand-100" />)}</div>
          ) : transactions.length === 0 ? (
            <Card className="border-stone-200 shadow-card"><CardContent className="p-8 text-center sm:p-10">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sand-100 text-copper-600"><ShoppingCart size={26} aria-hidden /></div>
              <p className="font-semibold text-stone-700">{t('noPurchases')}</p>
              <Link href="/cars" className="mt-4 inline-block"><Button variant="secondary">{t('browseCars')}</Button></Link>
            </CardContent></Card>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx: any) => (
                <Card key={tx.id} className="border-stone-200 shadow-card transition-shadow hover:shadow-lift">
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      {carThumb(tx.car)}
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-lg font-bold text-ink">{tx.car?.make} {tx.car?.model}</h3>
                        <p className="mt-1 text-sm text-stone-600">{formatDate(tx.createdAt)}</p>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-center">
                        {renderStatus(tx.status)}
                        <p className="text-lg font-extrabold text-petrol-800">{formatCurrency(Number(tx.amount))}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
