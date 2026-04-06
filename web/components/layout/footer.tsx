import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <span className="text-lg font-bold text-[var(--color-primary)]">🐚 PearlHub Pro</span>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Sri Lanka&apos;s multi‑vendor marketplace for stays, mobility, events &amp; services.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold">Explore</h4>
            <ul className="flex flex-col gap-2 text-sm text-[var(--color-muted)]">
              <li><Link href="/listings" className="hover:text-[var(--color-primary)]">All Listings</Link></li>
              <li><Link href="/listings?type=stays" className="hover:text-[var(--color-primary)]">Stays</Link></li>
              <li><Link href="/listings?type=mobility" className="hover:text-[var(--color-primary)]">Mobility</Link></li>
              <li><Link href="/listings?type=events" className="hover:text-[var(--color-primary)]">Events</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold">Company</h4>
            <ul className="flex flex-col gap-2 text-sm text-[var(--color-muted)]">
              <li><Link href="/about" className="hover:text-[var(--color-primary)]">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-[var(--color-primary)]">Contact</Link></li>
              <li><Link href="/privacy" className="hover:text-[var(--color-primary)]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[var(--color-primary)]">Terms of Service</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold">Host with us</h4>
            <p className="text-sm text-[var(--color-muted)]">
              Become a provider and start earning from your property, vehicle, or services.
            </p>
            <Link
              href="/register"
              className="mt-3 inline-block rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-primary)]/90"
            >
              Get Started
            </Link>
          </div>
        </div>

        <div className="mt-10 border-t border-[var(--color-border)] pt-6 text-center text-xs text-[var(--color-muted)]">
          © {new Date().getFullYear()} PearlHub Pro. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
