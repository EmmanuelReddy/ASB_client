'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '@/hooks/useapi';
import { PageShell } from '@/components/PageShell';
import { RoleGate } from '@/components/RoleGate';
import { formatDate } from '@/lib/format';

type User = {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'BUYER',
  });

  const loadUsers = async () => {
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const { data } = await api.post('/admin/users', form);
      setUsers((current) => [data, ...current]);
      setForm({ name: '', email: '', password: '', role: 'BUYER' });
      toast.success('User created successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to create user');
    } finally {
      setCreating(false);
    }
  };

  return (
    <RoleGate allow={['ADMIN']}>
      <PageShell
        eyebrow="Admin Dashboard"
        title="User Management"
        description="Review the platform user base, account roles, and account creation timeline from a single admin view."
      >
        <div className="mb-8 grid gap-8 xl:grid-cols-[0.95fr_1.4fr]">
          <form onSubmit={createUser} className="space-y-4 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-xl font-bold text-slate-900">Create User</h2>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((current) => ({ ...current, name: e.target.value }))}
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Full name"
            />
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm((current) => ({ ...current, email: e.target.value }))}
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Email address"
            />
            <input
              required
              type="password"
              minLength={6}
              value={form.password}
              onChange={(e) => setForm((current) => ({ ...current, password: e.target.value }))}
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Temporary password"
            />
            <select
              value={form.role}
              onChange={(e) => setForm((current) => ({ ...current, role: e.target.value }))}
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="BUYER">Buyer</option>
              <option value="SELLER">Seller</option>
              <option value="ADMIN">Admin</option>
            </select>
            <button
              type="submit"
              disabled={creating}
              className="w-full rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:bg-blue-300"
            >
              {creating ? 'Creating...' : 'Create User'}
            </button>
          </form>

          <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-white p-6 text-sm leading-7 text-slate-600">
            <h2 className="text-xl font-bold text-slate-900">Role Management Notes</h2>
            <p className="mt-3">
              Public registration can only create buyer and seller accounts. Admin accounts are only available through this protected panel.
            </p>
            <p className="mt-3">
              Existing user roles are now read-only from the dashboard. Create new protected accounts here with the right role from the start.
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-sm font-semibold text-slate-500">
                      Loading users...
                    </td>
                  </tr>
                ) : users.length ? (
                  users.map((user) => (
                    <tr key={user._id} className="text-sm text-slate-700">
                      <td className="px-6 py-4 font-semibold text-slate-900">{user.name}</td>
                      <td className="px-6 py-4">{user.email}</td>
                      <td className="px-6 py-4">{user.role}</td>
                      <td className="px-6 py-4">{formatDate(user.createdAt)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-sm font-semibold text-slate-500">
                      No users found.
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
