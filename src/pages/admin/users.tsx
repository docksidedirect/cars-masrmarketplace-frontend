import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableHead, TableBody, TableRow, TableCell, TableHeader } from '@/components/ui/table';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { formatDate } from '@/lib/utils';
import { Plus, Pencil, Trash2, User, Search } from 'lucide-react';

export default function AdminUsersPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'USER', phone: '' });

  useEffect(() => { if (!user || user.role !== 'ADMIN') { router.push('/'); return; } loadData(); }, [user]);

  const loadData = () => {
    const token = localStorage.getItem('token');
    fetch('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(data => { setUsers(data); setLoading(false); }).catch(() => setLoading(false));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (editingUser) {
      const res = await fetch(`/api/admin/users/${editingUser.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ name: form.name, role: form.role, phone: form.phone }) });
      if (res.ok) { toast('User updated', 'success'); setModalOpen(false); loadData(); }
      else toast('Failed to update', 'error');
    } else {
      const res = await fetch('/api/admin/users', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(form) });
      if (res.ok) { toast('User created', 'success'); setModalOpen(false); loadData(); }
      else toast('Failed to create', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this user?')) return;
    const token = localStorage.getItem('token');
    const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) { toast('Deleted', 'success'); loadData(); }
    else toast('Failed to delete', 'error');
  };

  const filteredUsers = users.filter((u: any) => u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()));

  if (!user || user.role !== 'ADMIN') return null;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-3xl font-bold text-gray-900">Users</h1><p className="text-gray-500 mt-1">{users.length} total</p></div>
        <Button onClick={() => { setEditingUser(null); setForm({ name: '', email: '', password: '', role: 'USER', phone: '' }); setModalOpen(true); }} leftIcon={<Plus size={18} />}>Add User</Button>
      </div>
      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <Input type="text" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} className="pl-11" />
      </div>
      {loading ? <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}</div> : (
        <Card className="border-0 shadow-sm"><CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHead><TableRow>
                <TableHeader>User</TableHeader><TableHeader>Role</TableHeader><TableHeader>Bookings</TableHeader><TableHeader>Joined</TableHeader><TableHeader align="right">Actions</TableHeader>
              </TableRow></TableHead>
              <TableBody>
                {filteredUsers.map((u: any) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[var(--tenant-color)]/10 flex items-center justify-center text-xs font-bold" style={{ color: 'var(--tenant-color)' }}>{u.name?.charAt(0).toUpperCase()}</div>
                        <div><p className="font-medium text-gray-900">{u.name}</p><p className="text-xs text-gray-500">{u.email}</p></div>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant={u.role === 'ADMIN' ? 'error' : u.role === 'MANAGER' ? 'warning' : 'default'} size="sm">{u.role}</Badge></TableCell>
                    <TableCell className="text-gray-600">{u._count?.bookings || 0}</TableCell>
                    <TableCell className="text-gray-500">{formatDate(u.createdAt)}</TableCell>
                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => { setEditingUser(u); setForm({ name: u.name, email: u.email, password: '', role: u.role, phone: u.phone || '' }); setModalOpen(true); }} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"><Pencil size={16} /></button>
                        <button onClick={() => handleDelete(u.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-600"><Trash2 size={16} /></button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent></Card>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingUser ? 'Edit User' : 'Add User'} size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          {!editingUser && <Input label="Email" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />}
          {!editingUser && <Input label="Password" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />}
          <Select label="Role" options={[{value:'USER',label:'User'},{value:'MANAGER',label:'Manager'},{value:'ADMIN',label:'Admin'}]} value={form.role} onChange={e => setForm({...form, role: e.target.value})} />
          <Input label="Phone" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1">{editingUser ? 'Update' : 'Create'}</Button>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
