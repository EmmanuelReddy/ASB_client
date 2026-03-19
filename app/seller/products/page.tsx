'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '@/hooks/useapi';
import { PageShell } from '@/components/PageShell';
import { RoleGate } from '@/components/RoleGate';
import { formatCurrency, formatDate } from '@/lib/format';

type Product = {
  _id: string;
  name: string;
  uvp: string;
  description: string;
  price: number;
  quantity: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  images: string[];
};

const initialForm = {
  id: '',
  name: '',
  uvp: '',
  description: '',
  price: '',
  quantity: '',
  image: null as File | null,
};

export default function SellerProductsPage() {
  const [form, setForm] = useState(initialForm);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');

  const isEditing = Boolean(form.id);

  const loadProducts = async () => {
    try {
      const { data } = await api.get('/products/myproducts');
      setProducts(data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to load your products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (isEditing) {
        await api.put(`/products/${form.id}`, {
          name: form.name,
          uvp: form.uvp,
          description: form.description,
          price: Number(form.price),
          quantity: Number(form.quantity),
        });
        toast.success('Product updated successfully');
      } else {
        const formData = new FormData();
        formData.append('name', form.name);
        formData.append('uvp', form.uvp);
        formData.append('description', form.description);
        formData.append('price', form.price);
        formData.append('quantity', form.quantity);
        if (form.image) {
          formData.append('image', form.image);
        }

        await api.post('/products', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        toast.success('Product submitted for review');
      }

      setForm(initialForm);
      loadProducts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || `Unable to ${isEditing ? 'update' : 'create'} product`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (product: Product) => {
    setPreviewUrl(product.images?.[0] || '');
    setForm({
      id: product._id,
      name: product.name,
      uvp: product.uvp,
      description: product.description,
      price: String(product.price),
      quantity: String(product.quantity),
      image: null,
    });
  };

  useEffect(() => {
    if (!form.image) {
      if (!isEditing) {
        setPreviewUrl('');
      }
      return;
    }

    const objectUrl = URL.createObjectURL(form.image);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [form.image, isEditing]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);

    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      if (form.id === id) {
        setForm(initialForm);
      }
      loadProducts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to delete product');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <RoleGate allow={['SELLER']}>
      <PageShell
        eyebrow="Seller Dashboard"
        title="My Products"
        description="Upload new products with UVP and imagery, then monitor approval status and available inventory."
      >
        <div className="grid gap-8 xl:grid-cols-[1.05fr_1.4fr]">
          <form onSubmit={handleSubmit} className="space-y-4 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-900">{isEditing ? 'Edit Product' : 'Upload Product'}</h2>
              {isEditing && (
                <button
                  type="button"
                  onClick={() => setForm(initialForm)}
                  className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-white"
                >
                  Cancel Edit
                </button>
              )}
            </div>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((current) => ({ ...current, name: e.target.value }))}
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Product name"
            />
            <input
              required
              value={form.uvp}
              onChange={(e) => setForm((current) => ({ ...current, uvp: e.target.value }))}
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Unique value proposition"
            />
            <textarea
              required
              value={form.description}
              onChange={(e) => setForm((current) => ({ ...current, description: e.target.value }))}
              className="min-h-32 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Describe the product"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => setForm((current) => ({ ...current, price: e.target.value }))}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Price"
              />
              <input
                required
                type="number"
                min="1"
                value={form.quantity}
                onChange={(e) => setForm((current) => ({ ...current, quantity: e.target.value }))}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Quantity"
              />
            </div>
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              disabled={isEditing}
              onChange={(e) => setForm((current) => ({ ...current, image: e.target.files?.[0] || null }))}
              className="block w-full rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-3 text-sm text-slate-500 disabled:bg-slate-100"
            />
            {previewUrl && (
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewUrl} alt="Selected product preview" className="h-48 w-full rounded-2xl object-cover" />
                <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  {isEditing ? 'Current product image' : 'Image preview'}
                </p>
              </div>
            )}
            {isEditing && (
              <p className="text-xs text-slate-500">
                Image replacement will be added in the next polish pass. Text, price, and stock can be edited now.
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:bg-blue-300"
            >
              {submitting ? (isEditing ? 'Saving...' : 'Publishing...') : (isEditing ? 'Save Changes' : 'Publish Product')}
            </button>
          </form>

          <div className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4">Created</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-sm font-semibold text-slate-500">
                        Loading your inventory...
                      </td>
                    </tr>
                  ) : products.length ? (
                    products.map((product) => (
                      <tr key={product._id} className="text-sm text-slate-700">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-900">{product.name}</p>
                          <p className="text-slate-500">{product.uvp}</p>
                        </td>
                        <td className="px-6 py-4">{product.status}</td>
                        <td className="px-6 py-4">{formatCurrency(product.price)}</td>
                        <td className="px-6 py-4">{product.quantity}</td>
                        <td className="px-6 py-4">{formatDate(product.createdAt)}</td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(product)}
                              className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(product._id)}
                              disabled={deletingId === product._id}
                              className="rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:bg-rose-300"
                            >
                              {deletingId === product._id ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-sm font-semibold text-slate-500">
                        You have not uploaded any products yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </PageShell>
    </RoleGate>
  );
}
