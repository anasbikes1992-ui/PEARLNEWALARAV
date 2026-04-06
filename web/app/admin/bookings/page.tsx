'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type { Booking } from '@/types/listing';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

const statusColor: Record<string, 'green' | 'blue' | 'yellow' | 'red' | 'gray'> = {
  confirmed: 'green', pending: 'yellow', completed: 'blue', cancelled: 'red', refunded: 'gray',
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const load = () => {
    setLoading(true);
    apiClient.admin.getBookings(page)
      .then((res) => { setBookings(res.data); setLastPage(res.last_page); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page]);

  const updateStatus = async (id: number, status: string) => {
    await apiClient.admin.updateBooking(id, { status });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">All Bookings</h1>

      {loading ? <Spinner /> : (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--color-surface)]">
              <tr className="border-b text-[var(--color-muted)]">
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Listing</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Dates</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-mono text-xs">{b.id}</td>
                  <td className="px-4 py-3 font-medium">{b.listing?.title ?? b.listing_id}</td>
                  <td className="px-4 py-3">{b.customer?.name ?? b.customer_id}</td>
                  <td className="px-4 py-3">{b.check_in} → {b.check_out}</td>
                  <td className="px-4 py-3 font-medium">LKR {b.total_price}</td>
                  <td className="px-4 py-3"><Badge color={statusColor[b.status] ?? 'gray'}>{b.status}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {b.status === 'pending' && <Button size="sm" onClick={() => updateStatus(b.id, 'confirmed')}>Confirm</Button>}
                      {b.status !== 'cancelled' && b.status !== 'completed' && (
                        <Button size="sm" variant="danger" onClick={() => updateStatus(b.id, 'cancelled')}>Cancel</Button>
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
