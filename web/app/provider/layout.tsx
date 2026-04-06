'use client';

import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';

const providerLinks = [
  { href: '/provider', label: 'Overview', icon: '📊' },
  { href: '/provider/listings', label: 'My Listings', icon: '🏠' },
  { href: '/provider/listings/new', label: 'Create Listing', icon: '➕' },
  { href: '/provider/bookings', label: 'Bookings', icon: '📅' },
  { href: '/provider/earnings', label: 'Earnings', icon: '💰' },
];

export default function ProviderLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="mx-auto flex max-w-7xl gap-0 px-4 py-6 sm:px-6 lg:gap-8">
        <Sidebar links={providerLinks} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </>
  );
}
