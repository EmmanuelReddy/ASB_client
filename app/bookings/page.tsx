'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '@/hooks/useapi';
import { PageShell } from '@/components/PageShell';
import { RoleGate } from '@/components/RoleGate';
import { formatCurrency, formatDate } from '@/lib/format';

type Booking = {
  _id: string;
  quantityBooked: number;
  status: string;
  createdAt: string;
  product?: {
    name: string;
    price: number;
  };
  seller?: {
    name: string;
    email: string;
  };
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBookings = async () => {
      try {
        const { data } = await api.get('/bookings/mybookings');
        setBookings(data);
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Unable to load your bookings');
      } finally {
        setLoading(false);
      }
    };

    loadBookings();
  }, []);

  return (
    <RoleGate allow={['BUYER']}>
      <PageShell
        eyebrow="Buyer Dashboard"
        title="My Bookings"
        description="Track the products you reserved, the seller behind each order, and the current booking status."
      >
        <div className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Seller</th>
                  <th className="px-6 py-4">Quantity</th>
                  <th className="px-6 py-4">Value</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Booked On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-sm font-semibold text-slate-500">
                      Loading your bookings...
                    </td>
                  </tr>
                ) : bookings.length ? (
                  bookings.map((booking) => (
                    <tr key={booking._id} className="text-sm text-slate-700">
                      <td className="px-6 py-4 font-semibold text-slate-900">{booking.product?.name}</td>
                      <td className="px-6 py-4">
                        <p className="font-semibold">{booking.seller?.name}</p>
                        <p className="text-slate-500">{booking.seller?.email}</p>
                      </td>
                      <td className="px-6 py-4">{booking.quantityBooked}</td>
                      <td className="px-6 py-4">
                        {formatCurrency((booking.product?.price || 0) * booking.quantityBooked)}
                      </td>
                      <td className="px-6 py-4">{booking.status}</td>
                      <td className="px-6 py-4">{formatDate(booking.createdAt)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-sm font-semibold text-slate-500">
                      You have not placed any bookings yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </PageShell>
    </RoleGate>
  );
}
