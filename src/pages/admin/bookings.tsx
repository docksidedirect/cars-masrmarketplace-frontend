import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Table, TableHead, TableBody, TableRow, TableCell, TableHeader } from '@/components/ui/table';
import { useToast } from '@/components/ui/toast';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Calendar, CheckCircle, XCircle, RotateCcw } from 'lucide-react';

export default function AdminBookingsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => { if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) { router.push('/'); return; } loadData(); }, [user, statusFilter]);

  const loadData = () => {
    const token = localStorage.getItem('token');
    const query = statusFilter ? `?status=${statusFilter}` : '';
    fetch(`/api/bookings/tenant${query}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(data => { setBookings(data); setLoading(false); }).catch(() => setLoading(false));
  };

  const updateStatus = async (id: string, status: string) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`/api/bookings/${id}/status`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }) });
    if (res.ok) { toast(`Status updated to ${status}`, 'success'); loadData(); }
    else toast('Failed to update status', 'error');
  };

  if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) return null;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-3xl font-bold text-gray-900">Bookings</h1><p className="text-gray-500 mt-1">{bookings.length} total</p></div>
        <Select label="" options={[{value:'',label:'All Statuses'},{value:'PENDING',label:'Pending'},{value:'CONFIRMED',label:'Confirmed'},{value:'ACTIVE',label:'Active'},{value:'COMPLETED',label:'Completed'},{value:'CANCELLED',label:'Cancelled'}]} value={statusFilter} onChange={e => setStatusFilter(e.target.value)} />
      </div>
      {loading ? <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}</div> : (
        <Card className="border-0 shadow-sm"><CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHead><TableRow>
                <TableHeader>Customer</TableHeader><TableHeader>Car</TableHeader><TableHeader>Dates</TableHeader><TableHeader>Status</TableHeader><TableHeader align="right">Amount</TableHeader><TableHeader align="right">Actions</TableHeader>
              </TableRow></TableHead>
              <TableBody>
                {bookings.map((b: any) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-medium text-gray-900">{b.user?.name}<p className="text-xs text-gray-500">{b.user?.email}</p></TableCell>
                    <TableCell className="text-gray-600">{b.car?.make} {b.car?.model}</TableCell>
                    <TableCell className="text-gray-500">{formatDate(b.startDate)} – {formatDate(b.endDate)}</TableCell>
                    <TableCell><Badge variant={b.status === 'CONFIRMED' ? 'success' : b.status === 'PENDING' ? 'warning' : b.status === 'ACTIVE' ? 'info' : 'default'} size="sm">{b.status}</Badge></TableCell>
                    <TableCell align="right" className="font-semibold">{formatCurrency(Number(b.totalPrice))}</TableCell>
                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-1">
                        {b.status === 'PENDING' && <button onClick={() => updateStatus(b.id, 'CONFIRMED')} className="p-1.5 rounded-lg hover:bg-green-50 text-green-600" title="Confirm"><CheckCircle size={16} /></button>}
                        {b.status === 'CONFIRMED' && <button onClick={() => updateStatus(b.id, 'ACTIVE')} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600" title="Activate"><Calendar size={16} /></button>}
                        {b.status === 'ACTIVE' && <button onClick={() => updateStatus(b.id, 'COMPLETED')} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600" title="Complete"><CheckCircle size={16} /></button>}
                        {(b.status === 'PENDING' || b.status === 'CONFIRMED') && <button onClick={() => updateStatus(b.id, 'CANCELLED')} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600" title="Cancel"><XCircle size={16} /></button>}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent></Card>
      )}
    </div>
  );
}
