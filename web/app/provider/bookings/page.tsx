'use client';

import { useEffect, useState } from 'react';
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

export default function ProviderBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    apiClient.getBookings(page)
      .then((res) => { setBookings(res.data); setLastPage(res.last_page); })
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Incoming Bookings</h1>

      {bookings.length === 0 ? (
        <EmptyState icon="📅" title="No bookings yet" description="Bookings from customers will appear here." />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Card key={b.id} className="transition-shadow hover:shadow-md">
              <CardBody>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold">{b.listing?.title ?? `Listing #${b.listing_id}`}</p>
                    <p className="mt-1 text-sm text-[var(--color-muted)]">
                      {b.customer?.name ?? `Customer #${b.customer_id}`} · {b.check_in} → {b.check_out} · {b.guests} guest{b.guests !== 1 ? 's' : ''}
                    </p>
                    {b.special_requests && <p className="mt-1 text-xs text-[var(--color-muted)] italic">"{b.special_requests}"</p>}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold">LKR {b.provider_earning}</p>
                      <p className="text-xs text-[var(--color-muted)]">your earning</p>
                    </div>
                    <Badge color={statusColor[b.status] ?? 'gray'}>{b.status}</Badge>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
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
