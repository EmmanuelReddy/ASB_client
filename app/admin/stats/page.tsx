'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '@/hooks/useapi';
import { PageShell, StatCard } from '@/components/PageShell';
import { RoleGate } from '@/components/RoleGate';
import { formatCurrency, formatDate } from '@/lib/format';

type Stats = {
  users: number;
  products: number;
  bookings: number;
  revenue: number;
};

type Product = {
  _id: string;
  name: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  seller?: {
    name: string;
    email: string;
  };
};

type Booking = {
  _id: string;
  quantityBooked: number;
  status: string;
  createdAt: string;
  buyer?: {
    name: string;
    email: string;
  };
  seller?: {
    name: string;
    email: string;
  };
  product?: {
    name: string;
    price: number;
  };
};

export default function AdminStatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const productStatusCounts = {
    Pending: products.filter((product) => product.status === 'Pending').length,
    Approved: products.filter((product) => product.status === 'Approved').length,
    Rejected: products.filter((product) => product.status === 'Rejected').length,
  };
  const chartRows = [
    { label: 'Users', value: stats?.users || 0, color: 'bg-blue-600' },
    { label: 'Products', value: stats?.products || 0, color: 'bg-indigo-600' },
    { label: 'Bookings', value: stats?.bookings || 0, color: 'bg-emerald-600' },
  ];
  const chartMax = Math.max(...chartRows.map((row) => row.value), 1);

  const loadData = async () => {
    try {
      const [statsResponse, productsResponse, bookingsResponse] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/products'),
        api.get('/admin/bookings'),
      ]);

      setStats(statsResponse.data);
      setProducts(productsResponse.data);
      setBookings(bookingsResponse.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to load admin dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateStatus = async (id: string, status: 'Approved' | 'Rejected') => {
    setUpdatingId(id);

    try {
      await api.put(`/admin/product/${id}`, { status });
      toast.success(`Product ${status.toLowerCase()}`);
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to update product status');
    } finally {
      setUpdatingId(null);
    }
  };

  const updateBookingStatus = async (id: string, status: string) => {
    setUpdatingId(id);

    try {
      const { data } = await api.put(`/bookings/${id}/status`, { status });
      setBookings((current) => current.map((booking) => (booking._id === id ? { ...booking, status: data.status } : booking)));
      toast.success('Booking status updated');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to update booking status');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <RoleGate allow={['ADMIN']}>
      <PageShell
        eyebrow="Admin Dashboard"
        title="System Stats"
        description="Track platform-wide health and moderate new product submissions before they reach the public marketplace."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Users" value={String(stats?.users || 0)} hint="All registered accounts." />
          <StatCard label="Products" value={String(stats?.products || 0)} hint="Listings across all sellers." />
          <StatCard label="Bookings" value={String(stats?.bookings || 0)} hint="Orders across the marketplace." />
          <StatCard label="Revenue" value={formatCurrency(stats?.revenue || 0)} hint="Aggregate sales volume." />
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">Platform Volume</h2>
            <div className="mt-6 space-y-5">
              {chartRows.map((row) => (
                <div key={row.label}>
                  <div className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-700">
                    <span>{row.label}</span>
                    <span>{row.value}</span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100">
                    <div
                      className={`h-3 rounded-full ${row.color}`}
                      style={{ width: `${(row.value / chartMax) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">Product Status Mix</h2>
            <div className="mt-6 space-y-4">
              {Object.entries(productStatusCounts).map(([label, value]) => (
                <div key={label} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm">
                  <span className="font-semibold text-slate-700">{label}</span>
                  <span className="text-lg font-black text-slate-900">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-lg font-bold text-slate-900">Product Moderation Queue</h2>
            <p className="mt-1 text-sm text-slate-500">Approve or reject submissions before they become visible in the buyer feed.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Seller</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Submitted</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-sm font-semibold text-slate-500">
                      Loading admin controls...
                    </td>
                  </tr>
                ) : products.length ? (
                  products.map((product) => (
                    <tr key={product._id} className="text-sm text-slate-700">
                      <td className="px-6 py-4 font-semibold text-slate-900">{product.name}</td>
                      <td className="px-6 py-4">
                        <p className="font-semibold">{product.seller?.name}</p>
                        <p className="text-slate-500">{product.seller?.email}</p>
                      </td>
                      <td className="px-6 py-4">{product.status}</td>
                      <td className="px-6 py-4">{formatDate(product.createdAt)}</td>
                      <td className="px-6 py-4">
                        <select
                          value={product.status}
                          onChange={(e) => updateStatus(product._id, e.target.value as 'Approved' | 'Rejected')}
                          disabled={updatingId === product._id}
                          className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Approved">Approved</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-sm font-semibold text-slate-500">
                      No products are waiting for moderation.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-lg font-bold text-slate-900">All Bookings</h2>
            <p className="mt-1 text-sm text-slate-500">Review buyer, seller, product, and order status across the full marketplace.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                  <th className="px-6 py-4">Buyer</th>
                  <th className="px-6 py-4">Seller</th>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Qty</th>
                  <th className="px-6 py-4">Value</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Created</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-10 text-sm font-semibold text-slate-500">
                      Loading bookings...
                    </td>
                  </tr>
                ) : bookings.length ? (
                  bookings.map((booking) => (
                    <tr key={booking._id} className="text-sm text-slate-700">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">{booking.buyer?.name}</p>
                        <p className="text-slate-500">{booking.buyer?.email}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">{booking.seller?.name}</p>
                        <p className="text-slate-500">{booking.seller?.email}</p>
                      </td>
                      <td className="px-6 py-4">{booking.product?.name}</td>
                      <td className="px-6 py-4">{booking.quantityBooked}</td>
                      <td className="px-6 py-4">{formatCurrency((booking.product?.price || 0) * booking.quantityBooked)}</td>
                      <td className="px-6 py-4">{booking.status}</td>
                      <td className="px-6 py-4">{formatDate(booking.createdAt)}</td>
                      <td className="px-6 py-4">
                        <select
                          value={booking.status}
                          onChange={(e) => updateBookingStatus(booking._id, e.target.value)}
                          disabled={updatingId === booking._id}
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
                    <td colSpan={8} className="px-6 py-10 text-sm font-semibold text-slate-500">
                      No bookings are available yet.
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
