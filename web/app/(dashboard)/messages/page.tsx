'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';
import type { Conversation } from '@/types/listing';
import { Card, CardBody } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/empty-state';

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.getConversations()
      .then((res) => setConversations(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Messages</h1>

      {conversations.length === 0 ? (
        <EmptyState icon="💬" title="No conversations" description="Start a conversation from a listing page." />
      ) : (
        <div className="space-y-3">
          {conversations.map((conv) => {
            const other = conv.participants?.[0];
            return (
              <Link key={conv.id} href={`/messages/${conv.id}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardBody>
                    <div className="flex items-center gap-4">
                      <Avatar name={other?.name ?? 'User'} src={other?.avatar_url ?? undefined} />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[var(--color-text)]">{other?.name ?? 'User'}</p>
                        {conv.last_message && (
                          <p className="truncate text-sm text-[var(--color-muted)]">
                            {conv.last_message.body}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-xs text-[var(--color-muted)]">
                        {new Date(conv.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </CardBody>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
