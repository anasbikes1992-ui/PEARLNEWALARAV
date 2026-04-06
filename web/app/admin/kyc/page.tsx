'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type { KycDocument } from '@/types/listing';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

const statusColor: Record<string, 'green' | 'yellow' | 'red' | 'gray'> = {
  approved: 'green', pending: 'yellow', rejected: 'red',
};

export default function AdminKycPage() {
  const [docs, setDocs] = useState<KycDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const load = () => {
    setLoading(true);
    apiClient.admin.getKycDocuments(page)
      .then((res) => { setDocs(res.data); setLastPage(res.last_page); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page]);

  const handleApprove = async (id: number) => {
    await apiClient.admin.approveKyc(id);
    load();
  };

  const handleReject = async (id: number) => {
    const reason = prompt('Rejection reason:');
    if (!reason) return;
    await apiClient.admin.rejectKyc(id, reason);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">KYC Documents</h1>

      {loading ? <Spinner /> : (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--color-surface)]">
              <tr className="border-b text-[var(--color-muted)]">
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Document</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Submitted</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((d) => (
                <tr key={d.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-mono text-xs">{d.id}</td>
                  <td className="px-4 py-3 font-medium">{d.user?.name ?? `User #${d.user_id}`}</td>
                  <td className="px-4 py-3">{d.document_type}</td>
                  <td className="px-4 py-3">
                    <a href={d.document_url} target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] underline">View</a>
                  </td>
                  <td className="px-4 py-3"><Badge color={statusColor[d.status] ?? 'gray'}>{d.status}</Badge></td>
                  <td className="px-4 py-3 text-[var(--color-muted)]">{new Date(d.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    {d.status === 'pending' && (
                      <div className="flex gap-1">
                        <Button size="sm" onClick={() => handleApprove(d.id)}>Approve</Button>
                        <Button size="sm" variant="danger" onClick={() => handleReject(d.id)}>Reject</Button>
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
