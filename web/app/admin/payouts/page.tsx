'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type { PayoutRequest } from '@/types/listing';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

const statusColor: Record<string, 'green' | 'yellow' | 'red' | 'gray'> = {
  approved: 'green', pending: 'yellow', rejected: 'red', processing: 'gray',
};

export default function AdminPayoutsPage() {
  const [payouts, setPayouts] = useState<PayoutRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const load = () => {
    setLoading(true);
    apiClient.admin.getPayouts(page)
      .then((res) => { setPayouts(res.data); setLastPage(res.last_page); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page]);

  const handleApprove = async (id: number) => {
    if (!confirm('Approve this payout?')) return;
    await apiClient.admin.approvePayout(id);
    load();
  };

  const handleReject = async (id: number) => {
    const reason = prompt('Rejection reason:');
    if (!reason) return;
    await apiClient.admin.rejectPayout(id, reason);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Payout Requests</h1>

      {loading ? <Spinner /> : (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--color-surface)]">
              <tr className="border-b text-[var(--color-muted)]">
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Requested</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payouts.map((p) => (
                <tr key={p.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-mono text-xs">{p.id}</td>
                  <td className="px-4 py-3 font-medium">{p.user?.name ?? `User #${p.user_id}`}</td>
                  <td className="px-4 py-3 font-bold">LKR {p.amount}</td>
                  <td className="px-4 py-3"><Badge color={statusColor[p.status] ?? 'gray'}>{p.status}</Badge></td>
                  <td className="px-4 py-3 text-[var(--color-muted)]">{new Date(p.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    {p.status === 'pending' && (
                      <div className="flex gap-1">
                        <Button size="sm" onClick={() => handleApprove(p.id)}>Approve</Button>
                        <Button size="sm" variant="danger" onClick={() => handleReject(p.id)}>Reject</Button>
                      </div>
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
