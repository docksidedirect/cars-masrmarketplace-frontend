import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import { useLanguage } from '@/i18n/LanguageContext';
import { apiFetch } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableHead, TableBody, TableRow, TableCell, TableHeader } from '@/components/ui/table';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';

export default function AdminUsersPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const { t, enumLabel, formatDate, formatNumber } = useLanguage();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'USER', phone: '' });

  useEffect(() => { if (!user || user.role !== 'ADMIN') { router.push('/'); return; } loadData(); }, [user]);

  const loadData = () => {
    const token = localStorage.getItem('token');
    apiFetch('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(data => { setUsers(data); setLoading(false); }).catch(() => setLoading(false));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (editingUser) {
      const res = await apiFetch(`/api/admin/users/${editingUser.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ name: form.name, role: form.role, phone: form.phone }) });
      if (res.ok) { toast(t('userUpdated'), 'success'); setModalOpen(false); loadData(); }
      else toast(t('failedUpdate'), 'error');
    } else {
      const res = await apiFetch('/api/admin/users', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(form) });
      if (res.ok) { toast(t('userCreated'), 'success'); setModalOpen(false); loadData(); }
      else toast(t('failedCreate'), 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('deleteUserConfirm'))) return;
    const token = localStorage.getItem('token');
    const res = await apiFetch(`/api/admin/users/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) { toast(t('deleted'), 'success'); loadData(); }
    else toast(t('failedDelete'), 'error');
  };

  const filteredUsers = users.filter((u: any) => u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()));

  if (!user || user.role !== 'ADMIN') return null;

  const actionClass = 'flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg transition';

  return (
    <>
      <Head><title>{`${t('usersTitle')} — CarMaster Pro`}</title></Head>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="page-title">{t('usersTitle')}</h1>
            <p className="page-subtitle">{t('totalCount', { count: formatNumber(users.length) })}</p>
          </div>
          <Button
            className="w-full shrink-0 sm:w-auto"
            onClick={() => { setEditingUser(null); setForm({ name: '', email: '', password: '', role: 'USER', phone: '' }); setModalOpen(true); }}
          >
            <Plus size={18} aria-hidden />{t('addUser')}
          </Button>
        </div>
        <div className="relative">
          <Search size={18} aria-hidden className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-stone-400" />
          <Input type="search" aria-label={t('searchUsers')} placeholder={t('searchUsers')} value={search} onChange={e => setSearch(e.target.value)} className="ps-11" />
        </div>
        {loading ? (
          <div className="space-y-3" aria-busy="true">{[1, 2, 3].map(i => <div key={i} className="h-16 animate-pulse rounded-xl border border-stone-200 bg-sand-100" />)}</div>
        ) : (
          <Card className="overflow-hidden border-stone-200 shadow-card"><CardContent className="p-0">
            <Table>
              <TableHead><TableRow>
                <TableHeader>{t('user')}</TableHeader>
                <TableHeader>{t('role')}</TableHeader>
                <TableHeader>{t('bookings')}</TableHeader>
                <TableHeader>{t('joined')}</TableHeader>
                <TableHeader className="text-end">{t('actions')}</TableHeader>
              </TableRow></TableHead>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-sm font-medium text-stone-500">{t('emptyUsers')}</td></tr>
                ) : filteredUsers.map((u: any) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-petrol-100 text-sm font-extrabold text-petrol-800">{u.name?.charAt(0).toUpperCase()}</div>
                        <div className="min-w-0">
                          <p className="font-semibold text-ink">{u.name}</p>
                          <p className="text-xs text-stone-500">{u.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant={u.role === 'ADMIN' ? 'info' : u.role === 'MANAGER' ? 'warning' : 'default'} size="sm">{enumLabel(u.role)}</Badge></TableCell>
                    <TableCell className="font-medium text-stone-600">{formatNumber(u._count?.bookings || 0)}</TableCell>
                    <TableCell className="text-stone-500">{formatDate(u.createdAt)}</TableCell>
                    <TableCell className="text-end">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => { setEditingUser(u); setForm({ name: u.name, email: u.email, password: '', role: u.role, phone: u.phone || '' }); setModalOpen(true); }}
                          aria-label={t('editUserAria', { name: u.name || '' })}
                          title={t('editUserAria', { name: u.name || '' })}
                          className={`${actionClass} text-stone-600 hover:bg-sand-100 hover:text-petrol-800`}
                        ><Pencil size={17} aria-hidden /></button>
                        <button
                          onClick={() => handleDelete(u.id)}
                          aria-label={t('deleteUserAria', { name: u.name || '' })}
                          title={t('deleteUserAria', { name: u.name || '' })}
                          className={`${actionClass} text-red-600 hover:bg-red-50`}
                        ><Trash2 size={17} aria-hidden /></button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent></Card>
        )}

        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingUser ? t('editUser') : t('addUser')} size="md">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label={t('name')} autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            {!editingUser && <Input label={t('email')} type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />}
            {!editingUser && <Input label={t('password')} type="password" autoComplete="new-password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />}
            <Select
              label={t('role')}
              options={[
                { value: 'USER', label: enumLabel('USER') },
                { value: 'MANAGER', label: enumLabel('MANAGER') },
                { value: 'ADMIN', label: enumLabel('ADMIN') },
              ]}
              value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}
            />
            <Input label={t('phone')} type="tel" autoComplete="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <div className="flex flex-col-reverse gap-3 pt-2 min-[480px]:flex-row">
              <Button type="button" variant="secondary" className="min-[480px]:flex-1" onClick={() => setModalOpen(false)}>{t('cancel')}</Button>
              <Button type="submit" className="min-[480px]:flex-1">{editingUser ? t('update') : t('create')}</Button>
            </div>
          </form>
        </Modal>
      </div>
    </>
  );
}
