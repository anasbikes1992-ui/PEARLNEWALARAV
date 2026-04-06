'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import type { Booking } from '@/types/listing';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

const statusColor: Record<string, 'green' | 'blue' | 'yellow' | 'red' | 'gray'> = {
  confirmed: 'green', pending: 'yellow', completed: 'blue', cancelled: 'red', refunded: 'gray',
};

const statusSteps = ['pending', 'confirmed', 'completed'] as const;

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    apiClient.getBooking(id).then((res) => setBooking(res.data)).finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!booking || !confirm('Are you sure you want to cancel this booking?')) return;
    setCancelling(true);
    try {
      await apiClient.cancelBooking(booking.id);
      setBooking({ ...booking, status: 'cancelled' });
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Spinner />;
  if (!booking) return <p className="py-12 text-center text-[var(--color-muted)]">Booking not found</p>;

  const currentStep = statusSteps.indexOf(booking.status as (typeof statusSteps)[number]);

  return (
    <div className="space-y-6">
      <button onClick={() => router.back()} className="text-sm text-[var(--color-primary)] hover:underline">
        ← Back to Bookings
      </button>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Booking #{booking.id.slice(0, 8)}</h1>
        <Badge color={statusColor[booking.status] ?? 'gray'}>{booking.status}</Badge>
      </div>

      {/* Status timeline */}
      {booking.status !== 'cancelled' && booking.status !== 'refunded' && (
        <div className="flex items-center gap-2">
          {statusSteps.map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold
                  ${i <= currentStep
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'bg-[var(--color-surface)] text-[var(--color-muted)]'}`}
              >
                {i + 1}
              </div>
              <span className={`text-sm capitalize ${i <= currentStep ? 'font-medium text-[var(--color-text)]' : 'text-[var(--color-muted)]'}`}>
                {step}
              </span>
              {i < statusSteps.length - 1 && (
                <div className={`h-0.5 w-8 ${i < currentStep ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]'}`} />
              )}
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Details */}
        <Card className="lg:col-span-2">
          <CardHeader><h2 className="text-lg font-semibold">Booking Details</h2></CardHeader>
          <CardBody>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-[var(--color-muted)]">Listing</dt>
                <dd className="mt-0.5 font-medium">{booking.listing?.title ?? `#${booking.listing_id}`}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-muted)]">Guests</dt>
                <dd className="mt-0.5 font-medium">{booking.guests}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-muted)]">Check-in</dt>
                <dd className="mt-0.5 font-medium">{booking.check_in}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-muted)]">Check-out</dt>
                <dd className="mt-0.5 font-medium">{booking.check_out}</dd>
              </div>
              {booking.special_requests && (
                <div className="col-span-2">
                  <dt className="text-[var(--color-muted)]">Special Requests</dt>
                  <dd className="mt-0.5">{booking.special_requests}</dd>
                </div>
              )}
              <div>
                <dt className="text-[var(--color-muted)]">Booked on</dt>
                <dd className="mt-0.5">{new Date(booking.created_at).toLocaleDateString()}</dd>
              </div>
            </dl>
          </CardBody>
        </Card>

        {/* Payment summary */}
        <Card>
          <CardHeader><h2 className="text-lg font-semibold">Payment</h2></CardHeader>
          <CardBody>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--color-muted)]">Total</span>
                <span className="font-bold text-lg">LKR {booking.total_price}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-muted)]">Platform Fee</span>
                <span>LKR {booking.platform_fee}</span>
              </div>
              <div className="flex justify-between border-t pt-3">
                <span className="text-[var(--color-muted)]">Provider Earning</span>
                <span>LKR {booking.provider_earning}</span>
              </div>
            </div>

            {(booking.status === 'pending' || booking.status === 'confirmed') && (
              <Button
                variant="danger"
                className="mt-6 w-full"
                onClick={handleCancel}
                isLoading={cancelling}
              >
                Cancel Booking
              </Button>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
