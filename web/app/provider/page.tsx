'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';
import type { Listing, Booking } from '@/types/listing';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';

export default function ProviderDashboardPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiClient.getListings(1).catch(() => ({ data: [], total: 0, current_page: 1, last_page: 1, per_page: 15 })),
      apiClient.getBookings(1).catch(() => ({ data: [], total: 0, current_page: 1, last_page: 1, per_page: 15 })),
    ]).then(([l, b]) => {
      setListings(l.data.slice(0, 5));
      setBookings(b.data.slice(0, 5));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const active = listings.filter((l) => l.is_active).length;
  const pending = bookings.filter((b) => b.status === 'pending').length;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Provider Dashboard</h1>
        <Link href="/provider/listings/new">
          <Button>+ New Listing</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardBody>
            <p className="text-sm text-[var(--color-muted)]">Active Listings</p>
            <p className="mt-1 text-3xl font-bold text-[var(--color-primary)]">{active}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-sm text-[var(--color-muted)]">Total Bookings</p>
            <p className="mt-1 text-3xl font-bold text-[var(--color-primary)]">{bookings.length}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-sm text-[var(--color-muted)]">Pending Approvals</p>
            <p className="mt-1 text-3xl font-bold text-[var(--color-accent)]">{pending}</p>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Bookings</h2>
            <Link href="/provider/bookings" className="text-sm text-[var(--color-primary)] hover:underline">View all →</Link>
          </div>
        </CardHeader>
        <CardBody>
          {bookings.length === 0 ? (
            <p className="py-6 text-center text-[var(--color-muted)]">No bookings yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-[var(--color-muted)]">
                    <th className="pb-2 font-medium">Customer</th>
                    <th className="pb-2 font-medium">Dates</th>
                    <th className="pb-2 font-medium">Earning</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id} className="border-b last:border-0">
                      <td className="py-3 font-medium">{b.customer?.name ?? `#${b.customer_id}`}</td>
                      <td className="py-3">{b.check_in} → {b.check_out}</td>
                      <td className="py-3">LKR {b.provider_earning}</td>
                      <td className="py-3"><Badge color={b.status === 'confirmed' ? 'green' : b.status === 'pending' ? 'yellow' : 'gray'}>{b.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
