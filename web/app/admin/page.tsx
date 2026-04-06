'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type { DashboardStats } from '@/types/listing';
import { Card, CardBody } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.admin.getDashboard().then(setStats).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const cards = [
    { label: 'Total Users', value: stats?.total_users ?? 0, color: 'var(--color-primary)' },
    { label: 'Active Listings', value: stats?.total_listings ?? 0, color: 'var(--color-accent)' },
    { label: 'Bookings', value: stats?.total_bookings ?? 0, color: '#22c55e' },
    { label: 'Revenue', value: `LKR ${stats?.total_revenue ?? '0'}`, color: '#a855f7' },
    { label: 'Pending Bookings', value: stats?.pending_bookings ?? 0, color: '#eab308' },
    { label: 'Active Disputes', value: stats?.active_disputes ?? 0, color: '#ef4444' },
    { label: 'Pending Payouts', value: stats?.pending_payouts ?? 0, color: '#f97316' },
    { label: 'Pending KYC', value: stats?.pending_kyc ?? 0, color: '#06b6d4' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Admin Dashboard</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardBody>
              <p className="text-sm text-[var(--color-muted)]">{c.label}</p>
              <p className="mt-1 text-3xl font-bold" style={{ color: c.color }}>{c.value}</p>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}
