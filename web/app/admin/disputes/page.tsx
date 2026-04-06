'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type { Dispute } from '@/types/listing';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

const statusColor: Record<string, 'green' | 'yellow' | 'red' | 'gray'> = {
  open: 'red', under_review: 'yellow', resolved: 'green', closed: 'gray',
};

export default function AdminDisputesPage() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const load = () => {
    setLoading(true);
    apiClient.admin.getDisputes(page)
      .then((res) => { setDisputes(res.data); setLastPage(res.last_page); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page]);

  const resolve = async (id: number, resolution: string) => {
    const adminNotes = prompt('Admin notes (optional):');
    await apiClient.admin.updateDispute(id, { status: resolution, admin_notes: adminNotes || undefined });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Disputes</h1>

      {loading ? <Spinner /> : (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--color-surface)]">
              <tr className="border-b text-[var(--color-muted)]">
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Booking</th>
                <th className="px-4 py-3 font-medium">Reason</th>
                <th className="px-4 py-3 font-medium">Filed By</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {disputes.map((d) => (
                <tr key={d.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-mono text-xs">{d.id}</td>
                  <td className="px-4 py-3">#{d.booking_id}</td>
                  <td className="px-4 py-3 max-w-xs truncate">{d.reason}</td>
                  <td className="px-4 py-3">{d.user?.name ?? `User #${d.user_id}`}</td>
                  <td className="px-4 py-3"><Badge color={statusColor[d.status] ?? 'gray'}>{d.status}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {d.status !== 'resolved' && d.status !== 'closed' && (
                        <>
                          <Button size="sm" onClick={() => resolve(d.id, 'resolved')}>Resolve</Button>
                          <Button size="sm" variant="outline" onClick={() => resolve(d.id, 'closed')}>Close</Button>
                        </>
                      )}
                    </div>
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
