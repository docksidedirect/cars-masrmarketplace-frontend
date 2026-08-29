import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Table, TableHead, TableBody, TableRow, TableCell, TableHeader } from '@/components/ui/table';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { formatDate } from '@/lib/utils';
import { MessageSquare, Mail, Phone, Trash2, Eye } from 'lucide-react';

export default function AdminInquiriesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [viewing, setViewing] = useState<any>(null);

  useEffect(() => { if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) { router.push('/'); return; } loadData(); }, [user, statusFilter]);

  const loadData = () => {
    const token = localStorage.getItem('token');
    const query = statusFilter ? `?status=${statusFilter}` : '';
    fetch(`/api/inquiries/tenant${query}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(data => { setInquiries(data); setLoading(false); }).catch(() => setLoading(false));
  };

  const updateStatus = async (id: string, status: string) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`/api/inquiries/${id}/status`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }) });
    if (res.ok) { toast('Status updated', 'success'); loadData(); }
    else toast('Failed to update', 'error');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this inquiry?')) return;
    const token = localStorage.getItem('token');
    const res = await fetch(`/api/inquiries/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) { toast('Deleted', 'success'); loadData(); }
    else toast('Failed to delete', 'error');
  };

  if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) return null;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-3xl font-bold text-gray-900">Inquiries</h1><p className="text-gray-500 mt-1">{inquiries.length} total</p></div>
        <Select label="" options={[{value:'',label:'All'},{value:'NEW',label:'New'},{value:'READ',label:'Read'},{value:'REPLIED',label:'Replied'},{value:'CLOSED',label:'Closed'}]} value={statusFilter} onChange={e => setStatusFilter(e.target.value)} />
      </div>
      {loading ? <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}</div> : (
        <Card className="border-0 shadow-sm"><CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHead><TableRow>
                <TableHeader>Name</TableHeader><TableHeader>Car</TableHeader><TableHeader>Message</TableHeader><TableHeader>Status</TableHeader><TableHeader align="right">Actions</TableHeader>
              </TableRow></TableHead>
              <TableBody>
                {inquiries.map((inq: any) => (
                  <TableRow key={inq.id}>
                    <TableCell><p className="font-medium text-gray-900">{inq.name}</p><p className="text-xs text-gray-500">{inq.email}</p></TableCell>
                    <TableCell className="text-gray-600">{inq.car ? `${inq.car.make} ${inq.car.model}` : 'General'}</TableCell>
                    <TableCell className="text-gray-500 max-w-xs truncate">{inq.message}</TableCell>
                    <TableCell><Badge variant={inq.status === 'NEW' ? 'warning' : inq.status === 'REPLIED' ? 'success' : 'default'} size="sm">{inq.status}</Badge></TableCell>
                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setViewing(inq)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600"><Eye size={16} /></button>
                        {inq.status === 'NEW' && <button onClick={() => updateStatus(inq.id, 'READ')} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600" title="Mark Read"><Eye size={16} /></button>}
                        {inq.status === 'READ' && <button onClick={() => updateStatus(inq.id, 'REPLIED')} className="p-1.5 rounded-lg hover:bg-green-50 text-green-600" title="Mark Replied"><Mail size={16} /></button>}
                        <button onClick={() => handleDelete(inq.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"><Trash2 size={16} /></button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent></Card>
      )}

      <Modal isOpen={!!viewing} onClose={() => setViewing(null)} title="Inquiry Details" size="md">
        {viewing && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-gray-500">Name</p><p className="font-medium">{viewing.name}</p></div>
              <div><p className="text-gray-500">Email</p><p className="font-medium">{viewing.email}</p></div>
              {viewing.phone && <div><p className="text-gray-500">Phone</p><p className="font-medium">{viewing.phone}</p></div>}
              <div><p className="text-gray-500">Date</p><p className="font-medium">{formatDate(viewing.createdAt)}</p></div>
            </div>
            <div><p className="text-gray-500 text-sm">Message</p><p className="mt-1 p-3 rounded-xl bg-gray-50 text-sm">{viewing.message}</p></div>
            {viewing.car && <div><p className="text-gray-500 text-sm">Related Car</p><p className="font-medium">{viewing.car.make} {viewing.car.model} ({viewing.car.year})</p></div>}
          </div>
        )}
      </Modal>
    </div>
  );
}
