'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '@/hooks/useapi';
import { PageShell, StatCard } from '@/components/PageShell';
import { RoleGate } from '@/components/RoleGate';
import { formatCurrency, formatDate } from '@/lib/format';

type Sale = {
  _id: string;
  quantityBooked: number;
  status: string;
  createdAt: string;
  product?: {
    name: string;
    price: number;
  };
  buyer?: {
    name: string;
    email: string;
  };
};

export default function SellerSalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadSales = async () => {
    try {
      const { data } = await api.get('/bookings/seller');
      setSales(data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to load sales');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSales();
  }, []);

  const updateBookingStatus = async (id: string, status: string) => {
    setUpdatingId(id);

    try {
      const { data } = await api.put(`/bookings/${id}/status`, { status });
      setSales((current) => current.map((sale) => (sale._id === id ? { ...sale, status: data.status } : sale)));
      toast.success('Booking status updated');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to update booking status');
    } finally {
      setUpdatingId(null);
    }
  };

  const totalRevenue = sales.reduce(
    (sum, sale) => sum + (sale.product?.price || 0) * sale.quantityBooked,
    0
  );

  return (
    <RoleGate allow={['SELLER']}>
      <PageShell
        eyebrow="Seller Dashboard"
        title="Sales"
        description="Review every booking placed against your approved inventory and keep a quick pulse on revenue."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard label="Orders" value={String(sales.length)} hint="Bookings across your products." />
          <StatCard label="Revenue" value={formatCurrency(totalRevenue)} hint="Computed from current product price and booked quantity." />
          <StatCard label="Recent Activity" value={sales[0] ? formatDate(sales[0].createdAt) : 'None'} hint="Latest booking date." />
        </div>

        <div className="mt-8 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                  <th className="px-6 py-4">Buyer</th>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Quantity</th>
                  <th className="px-6 py-4">Value</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-sm font-semibold text-slate-500">
                      Loading sales activity...
                    </td>
                  </tr>
                ) : sales.length ? (
                  sales.map((sale) => (
                    <tr key={sale._id} className="text-sm text-slate-700">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">{sale.buyer?.name}</p>
                        <p className="text-slate-500">{sale.buyer?.email}</p>
                      </td>
                      <td className="px-6 py-4">{sale.product?.name}</td>
                      <td className="px-6 py-4">{sale.quantityBooked}</td>
                      <td className="px-6 py-4">{formatCurrency((sale.product?.price || 0) * sale.quantityBooked)}</td>
                      <td className="px-6 py-4">{sale.status}</td>
                      <td className="px-6 py-4">{formatDate(sale.createdAt)}</td>
                      <td className="px-6 py-4">
                        <select
                          value={sale.status}
                          onChange={(e) => updateBookingStatus(sale._id, e.target.value)}
                          disabled={updatingId === sale._id}
                          className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-sm font-semibold text-slate-500">
                      No sales have been recorded yet.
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
