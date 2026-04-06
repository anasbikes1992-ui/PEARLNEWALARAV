'use client';

import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';

const adminLinks = [
  { href: '/admin', label: 'Dashboard', icon: '📊' },
  { href: '/admin/users', label: 'Users', icon: '👥' },
  { href: '/admin/bookings', label: 'Bookings', icon: '📅' },
  { href: '/admin/disputes', label: 'Disputes', icon: '⚖️' },
  { href: '/admin/payouts', label: 'Payouts', icon: '💰' },
  { href: '/admin/kyc', label: 'KYC Documents', icon: '📋' },
  { href: '/admin/pages', label: 'Site Pages', icon: '📄' },
  { href: '/admin/config', label: 'Configuration', icon: '⚙️' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="mx-auto flex max-w-7xl gap-0 px-4 py-6 sm:px-6 lg:gap-8">
        <Sidebar links={adminLinks} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </>
  );
}
