'use client';

import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';

const customerLinks = [
  { href: '/dashboard', label: 'Overview', icon: '📊' },
  { href: '/bookings', label: 'Bookings', icon: '📅' },
  { href: '/wallet', label: 'Wallet', icon: '💰' },
  { href: '/favorites', label: 'Favorites', icon: '❤️' },
  { href: '/messages', label: 'Messages', icon: '💬' },
  { href: '/notifications', label: 'Notifications', icon: '🔔' },
  { href: '/profile', label: 'Profile', icon: '👤' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="mx-auto flex max-w-7xl gap-0 px-4 py-6 sm:px-6 lg:gap-8">
        <Sidebar links={customerLinks} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </>
  );
}
