import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Calendar, Car, CheckCircle, Clock, AlertCircle, ArrowRight, Tag, ShoppingCart } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    Promise.all([
      fetch('/api/bookings/my', { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      fetch('/api/transactions/my', { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
    ]).then(([b, t]) => { setBookings(b); setTransactions(t); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const statusConfig: any = {
    CONFIRMED: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', label: 'Confirmed' },
    PENDING: { icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50', label: 'Pending' },
    ACTIVE: { icon: Car, color: 'text-blue-600', bg: 'bg-blue-50', label: 'Active' },
    COMPLETED: { icon: CheckCircle, color: 'text-gray-600', bg: 'bg-gray-50', label: 'Completed' },
    CANCELLED: { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50', label: 'Cancelled' },
    REFUNDED: { icon: AlertCircle, color: 'text-orange-600', bg: 'bg-orange-50', label: 'Refunded' },
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Activity</h1>
        <p className="text-gray-500 mt-1">Track your rentals and purchases</p>
      </div>

      {/* Bookings */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2"><Calendar size={20} /> My Rentals</h2>
        {loading ? (
          <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />)}</div>
        ) : bookings.length === 0 ? (
          <Card className="border-0 shadow-sm"><CardContent className="p-12 text-center">
            <Car size={32} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900">No rentals yet</h3>
            <Link href="/cars"><Button className="mt-4">Browse Cars</Button></Link>
          </CardContent></Card>
        ) : (
          <div className="space-y-3">
            {bookings.map((booking: any) => {
              const status = statusConfig[booking.status] || statusConfig.PENDING;
              const StatusIcon = status.icon;
              return (
                <Card key={booking.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="w-28 h-20 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                        {booking.car?.imageUrl ? <img src={booking.car.imageUrl} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-300"><Car size={24} /></div>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 text-lg">{booking.car?.make} {booking.car?.model}</h3>
                        <p className="text-sm text-gray-500 flex items-center gap-1"><Calendar size={14} />{formatDate(booking.startDate)} – {formatDate(booking.endDate)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${status.bg} ${status.color}`}><StatusIcon size={14} />{status.label}</div>
                        <p className="text-lg font-bold text-gray-900">{formatCurrency(Number(booking.totalPrice))}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Transactions */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2"><ShoppingCart size={20} /> My Purchases</h2>
        {loading ? (
          <div className="space-y-4">{[1,2].map(i => <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />)}</div>
        ) : transactions.length === 0 ? (
          <Card className="border-0 shadow-sm"><CardContent className="p-8 text-center text-gray-500">No purchases yet.</CardContent></Card>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx: any) => {
              const status = statusConfig[tx.status] || statusConfig.PENDING;
              const StatusIcon = status.icon;
              return (
                <Card key={tx.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="w-28 h-20 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                        {tx.car?.imageUrl ? <img src={tx.car.imageUrl} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-300"><Car size={24} /></div>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 text-lg">{tx.car?.make} {tx.car?.model}</h3>
                        <p className="text-sm text-gray-500">{formatDate(tx.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${status.bg} ${status.color}`}><StatusIcon size={14} />{status.label}</div>
                        <p className="text-lg font-bold text-gray-900">{formatCurrency(Number(tx.amount))}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
