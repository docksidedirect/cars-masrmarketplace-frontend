import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import { useLanguage } from '@/i18n/LanguageContext';
import { apiFetch } from '@/lib/api';
import { StatsCard } from '@/components/stats-card';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableHead, TableBody, TableRow, TableCell, TableHeader } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Users, Car, Calendar, DollarSign, TrendingUp, MessageSquare } from 'lucide-react';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { t, enumLabel, formatCurrency, formatDate, formatNumber } = useLanguage();
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    if (user.role !== 'ADMIN' && user.role !== 'MANAGER') { router.push('/'); return; }
    const token = localStorage.getItem('token');
    apiFetch('/api/admin/dashboard', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => { setStats(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user]);

  if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) return null;

  const recentActivity = stats.recentActivity || [];

  return (
    <>
      <Head><title>{`${t('adminDashboard')} — CarMaster Pro`}</title></Head>
      <div className="mx-auto max-w-6xl space-y-6 sm:space-y-8">
        <div>
          <h1 className="page-title">{t('adminDashboard')}</h1>
          <p className="page-subtitle">{t('adminSubtitle')}</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-36 animate-pulse rounded-xl border border-stone-200 bg-sand-100" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3">
            <StatsCard label={t('totalBookings')} value={formatNumber(stats.totalBookings || 0)} icon={<Calendar size={20} aria-hidden />} color="bg-petrol-50 text-petrol-700" change={`${formatNumber(stats.bookingGrowth || 0)}%`} positive={Number(stats.bookingGrowth) >= 0} />
            <StatsCard label={t('monthlyRevenue')} value={formatCurrency(stats.monthlyRevenue || 0)} icon={<DollarSign size={20} aria-hidden />} color="bg-emerald-50 text-emerald-700" change={`${formatNumber(stats.revenueGrowth || 0)}%`} positive={Number(stats.revenueGrowth) >= 0} />
            <StatsCard label={t('totalCars')} value={formatNumber(stats.totalCars || 0)} icon={<Car size={20} aria-hidden />} color="bg-copper-50 text-copper-600" />
            <StatsCard label={t('totalUsers')} value={formatNumber(stats.totalUsers || 0)} icon={<Users size={20} aria-hidden />} color="bg-amber-50 text-amber-700" />
            <StatsCard label={t('pendingInquiries')} value={formatNumber(stats.pendingInquiries || 0)} icon={<MessageSquare size={20} aria-hidden />} color="bg-petrol-100 text-petrol-800" />
            <StatsCard label={t('monthlyTransactions')} value={formatNumber(stats.monthlyTransactions || 0)} icon={<TrendingUp size={20} aria-hidden />} color="bg-stone-100 text-stone-600" />
          </div>
        )}

        <Card className="overflow-hidden border-stone-200 shadow-card">
          <CardContent className="p-0">
            <div className="flex items-center justify-between gap-3 border-b border-stone-200 bg-white px-5 py-4 sm:px-6">
              <h2 className="text-lg font-bold text-ink">{t('recentActivity')}</h2>
            </div>
            {loading ? (
              <div className="space-y-3 p-5 sm:p-6" aria-busy="true">{[1, 2, 3].map(i => <div key={i} className="h-12 animate-pulse rounded-lg bg-sand-100" />)}</div>
            ) : (
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeader>{t('customer')}</TableHeader>
                    <TableHeader>{t('car')}</TableHeader>
                    <TableHeader>{t('date')}</TableHeader>
                    <TableHeader>{t('status')}</TableHeader>
                    <TableHeader className="text-end">{t('amount')}</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentActivity.length === 0 ? (
                    <tr><td colSpan={5} className="px-5 py-10 text-center text-sm font-medium text-stone-500">{t('emptyActivity')}</td></tr>
                  ) : recentActivity.map((b: any) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-semibold text-ink">{b.user?.name || t('unknown')}</TableCell>
                      <TableCell className="text-stone-600">{b.car?.make} {b.car?.model}</TableCell>
                      <TableCell className="text-stone-500">{formatDate(b.createdAt)}</TableCell>
                      <TableCell><Badge variant={b.status === 'CONFIRMED' ? 'success' : b.status === 'PENDING' ? 'warning' : 'default'} size="sm">{enumLabel(b.status)}</Badge></TableCell>
                      <TableCell className="text-end font-bold text-petrol-800">{formatCurrency(Number(b.totalPrice))}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
