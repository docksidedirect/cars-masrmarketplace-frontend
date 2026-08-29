import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import { StatsCard } from '@/components/stats-card';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableHead, TableBody, TableRow, TableCell, TableHeader } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Users, Car, Calendar, DollarSign, TrendingUp, MessageSquare, ArrowRight } from 'lucide-react';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    if (user.role !== 'ADMIN' && user.role !== 'MANAGER') { router.push('/'); return; }
    const token = localStorage.getItem('token');
    fetch('/api/admin/dashboard', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => { setStats(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user]);

  if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) return null;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Manage your car business</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-32 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard label="Total Bookings" value={stats.totalBookings || 0} icon={<Calendar size={20} />} color="bg-blue-50 text-blue-600" change={`${stats.bookingGrowth || 0}%`} positive={Number(stats.bookingGrowth) >= 0} />
          <StatsCard label="Monthly Revenue" value={formatCurrency(stats.monthlyRevenue || 0)} icon={<DollarSign size={20} />} color="bg-green-50 text-green-600" change={`${stats.revenueGrowth || 0}%`} positive={Number(stats.revenueGrowth) >= 0} />
          <StatsCard label="Total Cars" value={stats.totalCars || 0} icon={<Car size={20} />} color="bg-purple-50 text-purple-600" />
          <StatsCard label="Total Users" value={stats.totalUsers || 0} icon={<Users size={20} />} color="bg-orange-50 text-orange-600" />
          <StatsCard label="Pending Inquiries" value={stats.pendingInquiries || 0} icon={<MessageSquare size={20} />} color="bg-yellow-50 text-yellow-600" />
          <StatsCard label="Monthly Transactions" value={stats.monthlyTransactions || 0} icon={<TrendingUp size={20} />} color="bg-teal-50 text-teal-600" />
        </div>
      )}

      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-lg text-gray-900">Recent Activity</h2>
          </div>
          {loading ? <div className="p-6 space-y-3">{[1,2,3].map(i => <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />)}</div> : (
            <div className="overflow-x-auto">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeader>Customer</TableHeader>
                    <TableHeader>Car</TableHeader>
                    <TableHeader>Date</TableHeader>
                    <TableHeader>Status</TableHeader>
                    <TableHeader align="right">Amount</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(stats.recentActivity || []).map((b: any) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium text-gray-900">{b.user?.name || 'Unknown'}</TableCell>
                      <TableCell className="text-gray-600">{b.car?.make} {b.car?.model}</TableCell>
                      <TableCell className="text-gray-500">{formatDate(b.createdAt)}</TableCell>
                      <TableCell><Badge variant={b.status === 'CONFIRMED' ? 'success' : b.status === 'PENDING' ? 'warning' : 'default'} size="sm">{b.status}</Badge></TableCell>
                      <TableCell align="right" className="font-semibold text-gray-900">{formatCurrency(Number(b.totalPrice))}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
