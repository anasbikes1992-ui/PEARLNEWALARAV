import { apiClient } from '@/lib/api-client';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Badge } from '@/components/ui/badge';
import type { Listing, Review } from '@/types/listing';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ListingDetailPage({ params }: Props) {
  const { id } = await params;
  const { data: listing } = await apiClient.getListing(Number(id)) as { data: Listing };

  let reviews: Review[] = [];
  try {
    const reviewRes = await apiClient.getListingReviews(Number(id));
    reviews = Array.isArray(reviewRes) ? reviewRes : (reviewRes as { data: Review[] }).data ?? [];
  } catch {
    // reviews optional
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 lg:px-8">
        {/* Image gallery */}
        <div className="grid gap-2 md:grid-cols-2 md:grid-rows-2">
          {(listing.images ?? []).slice(0, 4).map((img, i) => (
            <div
              key={i}
              className={`overflow-hidden rounded-[var(--radius-lg)] bg-gray-100 ${i === 0 ? 'md:row-span-2' : ''}`}
            >
              <img
                src={img}
                alt={`${listing.title} ${i + 1}`}
                className="h-full w-full object-cover"
                style={{ aspectRatio: i === 0 ? '4/3' : '16/9' }}
              />
            </div>
          ))}
          {(!listing.images || listing.images.length === 0) && (
            <div className="flex aspect-video items-center justify-center rounded-[var(--radius-lg)] bg-gray-100 text-[var(--color-muted)] md:col-span-2">
              No images available
            </div>
          )}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {/* Details */}
          <div className="lg:col-span-2">
            <div className="flex flex-wrap items-center gap-3">
              {listing.type && <Badge color="blue">{listing.type}</Badge>}
              {listing.is_featured && <Badge color="yellow">Featured</Badge>}
            </div>

            <h1 className="mt-3 text-3xl font-bold">{listing.title}</h1>

            {listing.address && (
              <p className="mt-2 text-sm text-[var(--color-muted)]">📍 {listing.address}</p>
            )}

            <div className="mt-6 border-t border-[var(--color-border)] pt-6">
              <h2 className="text-lg font-semibold">About this place</h2>
              <p className="mt-3 leading-relaxed text-[var(--color-muted)]">
                {listing.description ?? 'No description provided.'}
              </p>
            </div>

            {/* Amenities */}
            {listing.amenities && listing.amenities.length > 0 && (
              <div className="mt-6 border-t border-[var(--color-border)] pt-6">
                <h2 className="text-lg font-semibold">Amenities</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {listing.amenities.map((a) => (
                    <span key={a} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-sm">
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Rules */}
            {listing.rules && listing.rules.length > 0 && (
              <div className="mt-6 border-t border-[var(--color-border)] pt-6">
                <h2 className="text-lg font-semibold">House Rules</h2>
                <ul className="mt-3 space-y-1 text-sm text-[var(--color-muted)]">
                  {listing.rules.map((r) => (
                    <li key={r}>• {r}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Reviews */}
            <div className="mt-6 border-t border-[var(--color-border)] pt-6">
              <h2 className="text-lg font-semibold">
                Reviews {listing.avg_rating != null && `(⭐ ${Number(listing.avg_rating).toFixed(1)})`}
              </h2>
              {reviews.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--color-muted)]">No reviews yet.</p>
              ) : (
                <div className="mt-4 space-y-4">
                  {reviews.map((r) => (
                    <div key={r.id} className="rounded-[var(--radius-md)] border border-[var(--color-border)] p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{r.reviewer?.name ?? 'Guest'}</span>
                        <span className="text-sm text-amber-600">{'⭐'.repeat(r.rating)}</span>
                      </div>
                      {r.comment && <p className="mt-2 text-sm text-[var(--color-muted)]">{r.comment}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Booking sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-md)]">
              <div className="mb-4">
                <span className="text-3xl font-bold text-[var(--color-primary)]">${listing.price}</span>
                <span className="text-sm text-[var(--color-muted)]"> / {listing.price_unit ?? 'night'}</span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-[var(--color-muted)]">Check-in</label>
                  <input type="date" className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--color-muted)]">Check-out</label>
                  <input type="date" className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--color-muted)]">Guests</label>
                  <input type="number" min={1} defaultValue={1} className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] px-3 py-2 text-sm" />
                </div>
              </div>

              <button className="mt-4 w-full rounded-[var(--radius-md)] bg-[var(--color-primary)] py-3 font-semibold text-white transition hover:bg-[var(--color-primary)]/90">
                Reserve
              </button>

              <p className="mt-3 text-center text-xs text-[var(--color-muted)]">
                You won&apos;t be charged yet
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
