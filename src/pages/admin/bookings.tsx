import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import { useLanguage } from '@/i18n/LanguageContext';
import { apiFetch } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Table, TableHead, TableBody, TableRow, TableCell, TableHeader } from '@/components/ui/table';
import { useToast } from '@/components/ui/toast';
import { Calendar, CheckCircle, XCircle } from 'lucide-react';

export default function AdminBookingsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const { t, enumLabel, formatCurrency, formatDate, formatNumber } = useLanguage();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => { if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) { router.push('/'); return; } loadData(); }, [user, statusFilter]);

  const loadData = () => {
    const token = localStorage.getItem('token');
    const query = statusFilter ? `?status=${statusFilter}` : '';
    apiFetch(`/api/bookings/tenant${query}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(data => { setBookings(data); setLoading(false); }).catch(() => setLoading(false));
  };

  const updateStatus = async (id: string, status: string) => {
    const token = localStorage.getItem('token');
    const res = await apiFetch(`/api/bookings/${id}/status`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }) });
    if (res.ok) { toast(t('statusUpdatedTo', { status: enumLabel(status) }), 'success'); loadData(); }
    else toast(t('failedUpdateStatus'), 'error');
  };

  if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) return null;

  const actionClass = 'flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg transition';

  return (
    <>
      <Head><title>{`${t('bookings')} — CarMaster Pro`}</title></Head>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="page-title">{t('bookings')}</h1>
            <p className="page-subtitle">{t('totalCount', { count: formatNumber(bookings.length) })}</p>
          </div>
          <div className="w-full shrink-0 sm:w-56">
            <Select
              aria-label={t('status')}
              options={[
                { value: '', label: t('allStatuses') },
                { value: 'PENDING', label: enumLabel('PENDING') },
                { value: 'CONFIRMED', label: enumLabel('CONFIRMED') },
                { value: 'ACTIVE', label: enumLabel('ACTIVE') },
                { value: 'COMPLETED', label: enumLabel('COMPLETED') },
                { value: 'CANCELLED', label: enumLabel('CANCELLED') },
              ]}
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            />
          </div>
        </div>
        {loading ? (
          <div className="space-y-3" aria-busy="true">{[1, 2, 3].map(i => <div key={i} className="h-16 animate-pulse rounded-xl border border-stone-200 bg-sand-100" />)}</div>
        ) : (
          <Card className="overflow-hidden border-stone-200 shadow-card"><CardContent className="p-0">
            <Table>
              <TableHead><TableRow>
                <TableHeader>{t('customer')}</TableHeader>
                <TableHeader>{t('car')}</TableHeader>
                <TableHeader>{t('dates')}</TableHeader>
                <TableHeader>{t('status')}</TableHeader>
                <TableHeader className="text-end">{t('amount')}</TableHeader>
                <TableHeader className="text-end">{t('actions')}</TableHeader>
              </TableRow></TableHead>
              <TableBody>
                {bookings.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-10 text-center text-sm font-medium text-stone-500">{t('emptyBookings')}</td></tr>
                ) : bookings.map((b: any) => (
                  <TableRow key={b.id}>
                    <TableCell>
                      <p className="font-semibold text-ink">{b.user?.name}</p>
                      <p className="text-xs text-stone-500">{b.user?.email}</p>
                    </TableCell>
                    <TableCell className="text-stone-600">{b.car?.make} {b.car?.model}</TableCell>
                    <TableCell className="text-stone-500">{formatDate(b.startDate)} – {formatDate(b.endDate)}</TableCell>
                    <TableCell><Badge variant={b.status === 'CONFIRMED' ? 'success' : b.status === 'PENDING' ? 'warning' : b.status === 'ACTIVE' ? 'info' : 'default'} size="sm">{enumLabel(b.status)}</Badge></TableCell>
                    <TableCell className="text-end font-bold text-petrol-800">{formatCurrency(Number(b.totalPrice))}</TableCell>
                    <TableCell className="text-end">
                      <div className="flex items-center justify-end gap-1">
                        {b.status === 'PENDING' && (
                          <button onClick={() => updateStatus(b.id, 'CONFIRMED')} aria-label={t('confirm')} title={t('confirm')} className={`${actionClass} text-emerald-700 hover:bg-emerald-50`}><CheckCircle size={18} aria-hidden /></button>
                        )}
                        {b.status === 'CONFIRMED' && (
                          <button onClick={() => updateStatus(b.id, 'ACTIVE')} aria-label={t('activate')} title={t('activate')} className={`${actionClass} text-petrol-700 hover:bg-petrol-50`}><Calendar size={18} aria-hidden /></button>
                        )}
                        {b.status === 'ACTIVE' && (
                          <button onClick={() => updateStatus(b.id, 'COMPLETED')} aria-label={t('complete')} title={t('complete')} className={`${actionClass} text-stone-600 hover:bg-sand-100`}><CheckCircle size={18} aria-hidden /></button>
                        )}
                        {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                          <button onClick={() => updateStatus(b.id, 'CANCELLED')} aria-label={t('cancel')} title={t('cancel')} className={`${actionClass} text-red-600 hover:bg-red-50`}><XCircle size={18} aria-hidden /></button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent></Card>
        )}
      </div>
    </>
  );
}
