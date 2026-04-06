'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type { Notification } from '@/types/listing';
import { Card, CardBody } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/empty-state';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.getNotifications()
      .then(setNotifications)
      .finally(() => setLoading(false));
  }, []);

  const markRead = async (id: string) => {
    await apiClient.markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n)),
    );
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Notifications</h1>

      {notifications.length === 0 ? (
        <EmptyState icon="🔔" title="No notifications" description="You're all caught up!" />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card
              key={n.id}
              className={`transition-colors ${!n.read_at ? 'border-l-4 border-l-[var(--color-primary)]' : ''}`}
            >
              <CardBody>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className={`text-sm ${!n.read_at ? 'font-semibold' : ''}`}>
                      {(n.data as { message?: string }).message ?? n.type}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-muted)]">
                      {new Date(n.created_at).toLocaleString()}
                    </p>
                  </div>
                  {!n.read_at && (
                    <button
                      onClick={() => markRead(n.id)}
                      className="shrink-0 text-xs font-medium text-[var(--color-primary)] hover:underline"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
