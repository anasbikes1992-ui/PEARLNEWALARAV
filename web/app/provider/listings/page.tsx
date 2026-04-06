'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';
import type { Listing } from '@/types/listing';
import { Card, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/empty-state';

export default function ProviderListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    apiClient.getListings(page)
      .then((res) => { setListings(res.data); setLastPage(res.last_page); })
      .finally(() => setLoading(false));
  }, [page]);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    await apiClient.deleteListing(id);
    setListings((prev) => prev.filter((l) => l.id !== id));
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">My Listings</h1>
        <Link href="/provider/listings/new"><Button>+ New Listing</Button></Link>
      </div>

      {listings.length === 0 ? (
        <EmptyState icon="🏠" title="No listings yet" description="Create your first listing to start earning.">
          <Link href="/provider/listings/new"><Button>Create Listing</Button></Link>
        </EmptyState>
      ) : (
        <div className="space-y-4">
          {listings.map((l) => (
            <Card key={l.id} className="transition-shadow hover:shadow-md">
              <CardBody>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  {l.images?.[0] && (
                    <img src={l.images[0]} alt={l.title} className="h-20 w-28 shrink-0 rounded-[var(--radius-md)] object-cover" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-[var(--color-text)]">{l.title}</p>
                      <Badge color={l.is_active ? 'green' : 'red'}>{l.is_active ? 'Active' : 'Inactive'}</Badge>
                    </div>
                    <p className="mt-1 truncate text-sm text-[var(--color-muted)]">{l.address}, {l.city}</p>
                    <p className="mt-1 text-sm font-medium">LKR {l.price}/{l.category?.slug === 'mobility' ? 'day' : 'night'}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link href={`/provider/listings/${l.id}/edit`}>
                      <Button variant="outline" size="sm">Edit</Button>
                    </Link>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(l.id)}>Delete</Button>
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
