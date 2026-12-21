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
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { Mail, MailOpen, Trash2, Eye } from 'lucide-react';

export default function AdminInquiriesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const { t, enumLabel, formatDate, formatNumber } = useLanguage();
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [viewing, setViewing] = useState<any>(null);

  useEffect(() => { if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) { router.push('/'); return; } loadData(); }, [user, statusFilter]);

  const loadData = () => {
    const token = localStorage.getItem('token');
    const query = statusFilter ? `?status=${statusFilter}` : '';
    apiFetch(`/api/inquiries/tenant${query}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(data => { setInquiries(data); setLoading(false); }).catch(() => setLoading(false));
  };

  const updateStatus = async (id: string, status: string) => {
    const token = localStorage.getItem('token');
    const res = await apiFetch(`/api/inquiries/${id}/status`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }) });
    if (res.ok) { toast(t('statusUpdated'), 'success'); loadData(); }
    else toast(t('failedUpdate'), 'error');
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('deleteInquiryConfirm'))) return;
    const token = localStorage.getItem('token');
    const res = await apiFetch(`/api/inquiries/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) { toast(t('deleted'), 'success'); loadData(); }
    else toast(t('failedDelete'), 'error');
  };

  if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) return null;

  const actionClass = 'flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg transition';

  return (
    <>
      <Head><title>{`${t('inquiriesTitle')} — CarMaster Pro`}</title></Head>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="page-title">{t('inquiriesTitle')}</h1>
            <p className="page-subtitle">{t('totalCount', { count: formatNumber(inquiries.length) })}</p>
          </div>
          <div className="w-full shrink-0 sm:w-56">
            <Select
              aria-label={t('status')}
              options={[
                { value: '', label: t('all') },
                { value: 'NEW', label: enumLabel('NEW', 'inquiry') },
                { value: 'READ', label: enumLabel('READ', 'inquiry') },
                { value: 'REPLIED', label: enumLabel('REPLIED', 'inquiry') },
                { value: 'CLOSED', label: enumLabel('CLOSED', 'inquiry') },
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
                <TableHeader>{t('name')}</TableHeader>
                <TableHeader>{t('car')}</TableHeader>
                <TableHeader>{t('message')}</TableHeader>
                <TableHeader>{t('status')}</TableHeader>
                <TableHeader className="text-end">{t('actions')}</TableHeader>
              </TableRow></TableHead>
              <TableBody>
                {inquiries.length === 0 ? (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-sm font-medium text-stone-500">{t('emptyInquiries')}</td></tr>
                ) : inquiries.map((inq: any) => (
                  <TableRow key={inq.id}>
                    <TableCell>
                      <p className="font-semibold text-ink">{inq.name}</p>
                      <p className="text-xs text-stone-500">{inq.email}</p>
                    </TableCell>
                    <TableCell className="text-stone-600">{inq.car ? `${inq.car.make} ${inq.car.model}` : t('general')}</TableCell>
                    <TableCell className="max-w-xs truncate text-stone-500">{inq.message}</TableCell>
                    <TableCell><Badge variant={inq.status === 'NEW' ? 'warning' : inq.status === 'REPLIED' ? 'success' : 'default'} size="sm">{enumLabel(inq.status, 'inquiry')}</Badge></TableCell>
                    <TableCell className="text-end">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setViewing(inq)} aria-label={t('viewInquiry')} title={t('viewInquiry')} className={`${actionClass} text-stone-600 hover:bg-sand-100`}><Eye size={18} aria-hidden /></button>
                        {inq.status === 'NEW' && (
                          <button onClick={() => updateStatus(inq.id, 'READ')} aria-label={t('markRead')} title={t('markRead')} className={`${actionClass} text-petrol-700 hover:bg-petrol-50`}><MailOpen size={18} aria-hidden /></button>
                        )}
                        {inq.status === 'READ' && (
                          <button onClick={() => updateStatus(inq.id, 'REPLIED')} aria-label={t('markReplied')} title={t('markReplied')} className={`${actionClass} text-emerald-700 hover:bg-emerald-50`}><Mail size={18} aria-hidden /></button>
                        )}
                        <button onClick={() => handleDelete(inq.id)} aria-label={t('deleteInquiry')} title={t('deleteInquiry')} className={`${actionClass} text-red-600 hover:bg-red-50`}><Trash2 size={18} aria-hidden /></button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent></Card>
        )}

        <Modal isOpen={!!viewing} onClose={() => setViewing(null)} title={t('inquiryDetails')} size="md">
          {viewing && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 text-sm min-[480px]:grid-cols-2">
                <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wide text-stone-500">{t('name')}</p><p className="mt-1 break-words font-semibold text-ink">{viewing.name}</p></div>
                <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wide text-stone-500">{t('email')}</p><p className="mt-1 break-all font-semibold text-ink">{viewing.email}</p></div>
                {viewing.phone && <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wide text-stone-500">{t('phone')}</p><p className="mt-1 break-all font-semibold text-ink">{viewing.phone}</p></div>}
                <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wide text-stone-500">{t('date')}</p><p className="mt-1 font-semibold text-ink">{formatDate(viewing.createdAt)}</p></div>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-stone-500">{t('message')}</p>
                <p className="mt-2 whitespace-pre-wrap break-words rounded-lg border border-stone-200 bg-sand-50 p-3.5 text-sm text-stone-800">{viewing.message}</p>
              </div>
              {viewing.car && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-stone-500">{t('relatedCar')}</p>
                  <p className="mt-1 font-semibold text-petrol-800">{viewing.car.make} {viewing.car.model} ({viewing.car.year})</p>
                </div>
              )}
            </div>
          )}
        </Modal>
      </div>
    </>
  );
}
