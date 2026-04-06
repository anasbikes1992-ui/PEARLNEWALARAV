'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';
import type { Booking } from '@/types/listing';
import { Card, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';

const statusColor: Record<string, 'green' | 'blue' | 'yellow' | 'red' | 'gray'> = {
  confirmed: 'green', pending: 'yellow', completed: 'blue', cancelled: 'red', refunded: 'gray',
};

const tabs = ['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const;

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    setLoading(true);
    apiClient.getBookings(page).then((res) => {
      setBookings(res.data);
      setLastPage(res.last_page);
    }).finally(() => setLoading(false));
  }, [page]);

  const filtered = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">My Bookings</h1>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium capitalize transition-colors
              ${filter === t
                ? 'bg-[var(--color-primary)] text-white'
                : 'bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-text)]'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="📅" title="No bookings found" description="Your bookings will appear here." />
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => (
            <Link key={b.id} href={`/bookings/${b.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardBody>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-semibold text-[var(--color-text)]">
                        {b.listing?.title ?? `Listing #${b.listing_id}`}
                      </p>
                      <p className="mt-1 text-sm text-[var(--color-muted)]">
                        {b.check_in} → {b.check_out} · {b.guests} guest{b.guests !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-lg font-bold">LKR {b.total_price}</span>
                      <Badge color={statusColor[b.status] ?? 'gray'}>{b.status}</Badge>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {lastPage > 1 && (
        <div className="flex items-center justify-center gap-4">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-sm text-[var(--color-muted)]">Page {page} of {lastPage}</span>
          <Button variant="outline" size="sm" disabled={page >= lastPage} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
