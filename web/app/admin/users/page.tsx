'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type { User } from '@/types/listing';
import { Card, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');

  const load = () => {
    setLoading(true);
    apiClient.admin.getUsers(page, search, role)
      .then((res) => { setUsers(res.data); setLastPage(res.last_page); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page]);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setPage(1); load(); };

  const handleSuspend = async (id: number) => {
    if (!confirm('Suspend this user?')) return;
    await apiClient.admin.suspendUser(id);
    load();
  };

  const handleUnsuspend = async (id: number) => {
    await apiClient.admin.unsuspendUser(id);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Users</h1>

      <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1"><Input placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <select value={role} onChange={(e) => setRole(e.target.value)} className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 py-2.5 text-sm">
          <option value="">All roles</option>
          <option value="customer">Customer</option>
          <option value="provider">Provider</option>
          <option value="driver">Driver</option>
          <option value="admin">Admin</option>
        </select>
        <Button type="submit">Filter</Button>
      </form>

      {loading ? <Spinner /> : (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--color-surface)]">
              <tr className="border-b text-[var(--color-muted)]">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Verified</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3"><Badge color="blue">{u.roles?.[0]?.name ?? '-'}</Badge></td>
                  <td className="px-4 py-3"><Badge color={u.is_verified ? 'green' : 'yellow'}>{u.is_verified ? 'Yes' : 'No'}</Badge></td>
                  <td className="px-4 py-3 text-[var(--color-muted)]">{new Date(u.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    {u.is_suspended ? (
                      <Button size="sm" variant="outline" onClick={() => handleUnsuspend(u.id)}>Unsuspend</Button>
                    ) : (
                      <Button size="sm" variant="danger" onClick={() => handleSuspend(u.id)}>Suspend</Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {lastPage > 1 && (
        <div className="flex items-center justify-center gap-4">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span className="text-sm text-[var(--color-muted)]">Page {page} of {lastPage}</span>
          <Button variant="outline" size="sm" disabled={page >= lastPage} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}
