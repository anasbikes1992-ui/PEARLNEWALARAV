import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import type { Listing } from '@/types/listing';

interface ListingCardProps {
  listing: Listing;
}

const categoryColors: Record<string, 'blue' | 'green' | 'purple' | 'yellow'> = {
  stays: 'blue',
  mobility: 'green',
  events: 'purple',
  services: 'yellow',
};

export function ListingCard({ listing }: ListingCardProps) {
  const heroImg = listing.images?.[0] ?? '/placeholder-listing.jpg';

  return (
    <Link href={`/listings/${listing.id}`} className="group block">
      <article className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white shadow-[var(--shadow-sm)] transition-shadow hover:shadow-[var(--shadow-md)]">
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
          <img
            src={heroImg}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          {listing.type && (
            <Badge color={categoryColors[listing.type] ?? 'gray'} className="absolute left-3 top-3">
              {listing.type}
            </Badge>
          )}
        </div>

        <div className="flex flex-col gap-1.5 p-4">
          <h3 className="line-clamp-1 font-semibold text-[var(--color-text)] group-hover:text-[var(--color-primary)]">
            {listing.title}
          </h3>

          {listing.address && (
            <p className="line-clamp-1 text-xs text-[var(--color-muted)]">
              📍 {listing.address}
            </p>
          )}

          <div className="mt-1 flex items-center justify-between">
            <span className="text-lg font-bold text-[var(--color-primary)]">
              ${listing.price}
              <span className="text-xs font-normal text-[var(--color-muted)]">
                /{listing.price_unit ?? 'night'}
              </span>
            </span>

            {listing.avg_rating != null && (
              <span className="flex items-center gap-1 text-sm text-amber-600">
                ⭐ {Number(listing.avg_rating).toFixed(1)}
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}
