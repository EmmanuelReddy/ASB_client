'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '@/hooks/useapi';
import { PageShell, StatCard } from '@/components/PageShell';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/format';

type Product = {
  _id: string;
  name: string;
  uvp: string;
  description: string;
  price: number;
  quantity: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  images: string[];
  seller?: {
    name: string;
    email: string;
  };
};

export default function MarketplacePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingProductId, setBookingProductId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'in-stock'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'name'>('featured');
  const { user, ready } = useAuth();

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const { data } = await api.get('/products');
        setProducts(data);
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Unable to load marketplace products');
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  const handleBooking = async (productId: string) => {
    setBookingProductId(productId);

    try {
      await api.post('/bookings', { productId, quantityBooked: 1 });
      toast.success('Booking created successfully');
      setProducts((current) =>
        current.map((product) =>
          product._id === productId
            ? { ...product, quantity: Math.max(0, product.quantity - 1) }
            : product
        )
      );
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to create booking');
    } finally {
      setBookingProductId(null);
    }
  };

  const inStock = products.filter((product) => product.quantity > 0).length;
  const visibleProducts = [...products]
    .filter((product) => {
      const text = `${product.name} ${product.uvp} ${product.description} ${product.seller?.name || ''}`.toLowerCase();
      const matchesSearch = text.includes(search.toLowerCase());
      const matchesStock = stockFilter === 'all' || product.quantity > 0;
      return matchesSearch && matchesStock;
    })
    .sort((left, right) => {
      if (sortBy === 'price-low') return left.price - right.price;
      if (sortBy === 'price-high') return right.price - left.price;
      if (sortBy === 'name') return left.name.localeCompare(right.name);
      return 0;
    });

  return (
    <PageShell
      eyebrow="Buyer Feed"
      title="Marketplace"
      description="Browse approved products from the seller network and reserve inventory directly from the buyer feed."
    >
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Approved Listings" value={String(products.length)} hint="Only approved stock is shown publicly." />
        <StatCard label="In Stock" value={String(inStock)} hint="Products ready for immediate booking." />
        <StatCard label="Buyer Access" value={user?.role === 'BUYER' ? 'Enabled' : 'Preview'} hint="Sign in as a buyer to create bookings." />
      </div>

      <div className="mt-8 grid gap-4 rounded-[1.75rem] border border-slate-200 bg-white p-5 lg:grid-cols-[1.4fr_0.8fr_0.8fr]">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Search by product, UVP, description, or seller"
        />
        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value as 'all' | 'in-stock')}
          className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All stock</option>
          <option value="in-stock">In stock only</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-low' | 'price-high' | 'name')}
          className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="featured">Featured</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="name">Name: A to Z</option>
        </select>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          <p className="text-sm font-semibold text-slate-500">Loading products...</p>
        ) : visibleProducts.length ? (
          visibleProducts.map((product) => (
            <article key={product._id} className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm">
              <div className="aspect-[4/3] bg-slate-100">
                {product.images?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_top,#dbeafe_0%,#e2e8f0_60%,#f8fafc_100%)] text-sm font-semibold text-slate-500">
                    No image uploaded
                  </div>
                )}
              </div>
              <div className="space-y-4 p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{product.name}</h2>
                    <p className="mt-2 text-sm font-semibold text-blue-600">{product.uvp}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-slate-600">
                    {product.quantity} left
                  </span>
                </div>
                <p className="text-sm leading-6 text-slate-600">{product.description}</p>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-2xl font-black text-slate-900">{formatCurrency(product.price)}</p>
                    <p className="text-sm text-slate-500">Seller: {product.seller?.name || 'Marketplace Seller'}</p>
                  </div>
                  {ready && user?.role === 'BUYER' ? (
                    <button
                      onClick={() => handleBooking(product._id)}
                      disabled={product.quantity === 0 || bookingProductId === product._id}
                      className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:bg-blue-300"
                    >
                      {bookingProductId === product._id ? 'Booking...' : 'Book Now'}
                    </button>
                  ) : (
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Buyer login required
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))
        ) : (
          <p className="text-sm font-semibold text-slate-500">No products match your current search and filter settings.</p>
        )}
      </div>
    </PageShell>
  );
}
