import { apiClient } from '@/lib/api-client';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { ListingCard } from '@/components/listings/listing-card';
import type { Listing } from '@/types/listing';

export const revalidate = 120;

interface Props {
  searchParams: Promise<{ type?: string; page?: string }>;
}

export default async function ListingsPage({ searchParams }: Props) {
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const res = await apiClient.getListings(page);
  const listings: Listing[] = Array.isArray(res) ? res : (res as { data: Listing[] }).data ?? [];
  const activeType = params.type ?? 'all';

  const types = ['all', 'stays', 'mobility', 'events', 'services'];
  const filtered = activeType === 'all' ? listings : listings.filter((l) => l.type === activeType);

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Explore Listings</h1>
          <p className="mt-2 text-[var(--color-muted)]">Find your next experience in Sri Lanka</p>
        </div>

        {/* Type filter tabs */}
        <div className="mb-8 flex flex-wrap gap-2">
          {types.map((t) => (
            <a
              key={t}
              href={t === 'all' ? '/listings' : `/listings?type=${t}`}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors
                ${t === activeType
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'border border-[var(--color-border)] bg-white text-[var(--color-muted)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                }`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </a>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
            <span className="text-5xl">🔍</span>
            <h3 className="text-lg font-semibold">No listings found</h3>
            <p className="text-sm text-[var(--color-muted)]">Try changing the filter or check back later.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
