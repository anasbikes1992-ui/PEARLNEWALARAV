'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiClient, ApiError } from '@/lib/api-client';
import type { Booking, WalletData, Listing } from '@/types/listing';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';

const statusColor: Record<string, 'green' | 'blue' | 'yellow' | 'red' | 'gray'> = {
  confirmed: 'green',
  pending: 'yellow',
  completed: 'blue',
  cancelled: 'red',
  refunded: 'gray',
};

export default function CustomerDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [favorites, setFavorites] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [bookingsRes, walletRes, favsRes] = await Promise.all([
          apiClient.getBookings(1),
          apiClient.getWallet().catch(() => null),
          apiClient.getFavorites().catch(() => ({ data: [] })),
        ]);
        setBookings(bookingsRes.data.slice(0, 5));
        setWallet(walletRes);
        setFavorites(favsRes.data);
      } catch {
        // handled individually above
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <Spinner />;

  const upcoming = bookings.filter((b) => b.status === 'confirmed' || b.status === 'pending');

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Dashboard</h1>

      {/* Stats cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardBody>
            <p className="text-sm text-[var(--color-muted)]">Upcoming Bookings</p>
            <p className="mt-1 text-3xl font-bold text-[var(--color-primary)]">{upcoming.length}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-sm text-[var(--color-muted)]">Wallet Balance</p>
            <p className="mt-1 text-3xl font-bold text-[var(--color-primary)]">
              LKR {wallet?.balance ?? '0.00'}
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-sm text-[var(--color-muted)]">Saved Favorites</p>
            <p className="mt-1 text-3xl font-bold text-[var(--color-primary)]">{favorites.length}</p>
          </CardBody>
        </Card>
      </div>

      {/* Recent bookings */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Bookings</h2>
            <Link href="/bookings" className="text-sm font-medium text-[var(--color-primary)] hover:underline">
              View all →
            </Link>
          </div>
        </CardHeader>
        <CardBody>
          {bookings.length === 0 ? (
            <p className="py-8 text-center text-[var(--color-muted)]">No bookings yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-[var(--color-muted)]">
                    <th className="pb-2 font-medium">Listing</th>
                    <th className="pb-2 font-medium">Check-in</th>
                    <th className="pb-2 font-medium">Check-out</th>
                    <th className="pb-2 font-medium">Total</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id} className="border-b last:border-0">
                      <td className="py-3">
                        <Link href={`/bookings/${b.id}`} className="font-medium hover:text-[var(--color-primary)]">
                          {b.listing?.title ?? `Listing #${b.listing_id}`}
                        </Link>
                      </td>
                      <td className="py-3">{b.check_in}</td>
                      <td className="py-3">{b.check_out}</td>
                      <td className="py-3">LKR {b.total_price}</td>
                      <td className="py-3">
                        <Badge color={statusColor[b.status] ?? 'gray'}>{b.status}</Badge>
                      </td>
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
