import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const categories = [
  { slug: "stays", icon: "🏨", label: "Stays", desc: "Beach villas, boutique hotels, jungle lodges" },
  { slug: "mobility", icon: "🚗", label: "Mobility", desc: "Tuk-tuks, car rentals, chauffeur services" },
  { slug: "events", icon: "🎉", label: "Events", desc: "Cultural shows, adventure tours, workshops" },
  { slug: "services", icon: "💆", label: "Services", desc: "Spa, wellness, photography, guides" },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[var(--color-primary)] via-[#0D5F8A] to-[#0B4A6F]">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.4\'%3E%3Ccircle cx=\'7\' cy=\'7\' r=\'1\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }} />
          <div className="relative mx-auto max-w-7xl px-4 py-24 lg:px-8 lg:py-36">
            <div className="max-w-2xl">
              <span className="inline-block rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium text-white/90 backdrop-blur-sm">
                🌴 Discover Sri Lanka
              </span>
              <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                Your gateway to <br />
                <span className="text-[var(--color-accent)]">unforgettable</span> experiences
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-white/80">
                Book stays, rides, tours and local services — all in one platform.
                Trusted by travelers and providers across the island.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/listings"
                  className="rounded-[var(--radius-md)] bg-[var(--color-accent)] px-6 py-3 font-semibold text-gray-900 shadow-lg transition hover:bg-amber-400"
                >
                  Explore Listings
                </Link>
                <Link
                  href="/register"
                  className="rounded-[var(--radius-md)] border border-white/30 bg-white/10 px-6 py-3 font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  Become a Host
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <h2 className="text-center text-3xl font-bold">Browse by category</h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-[var(--color-muted)]">
              Explore the best of what Sri Lanka has to offer, curated for every traveler.
            </p>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/listings?type=${cat.slug}`}
                  className="group flex flex-col items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-8 text-center shadow-[var(--shadow-sm)] transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-md)]"
                >
                  <span className="text-4xl">{cat.icon}</span>
                  <h3 className="text-lg font-semibold group-hover:text-[var(--color-primary)]">{cat.label}</h3>
                  <p className="text-sm text-[var(--color-muted)]">{cat.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="bg-[var(--color-surface)] py-20">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <h2 className="text-center text-3xl font-bold">How it works</h2>
            <div className="mt-12 grid gap-8 sm:grid-cols-3">
              {[
                { step: "1", title: "Browse & Search", desc: "Find stays, rides, events and services with powerful filters and map search." },
                { step: "2", title: "Book Securely", desc: "Pay safely via WebXPay. Your payment is held in escrow until check-in." },
                { step: "3", title: "Enjoy & Review", desc: "Experience Sri Lanka and leave a review to help the community." },
              ].map((item) => (
                <div key={item.step} className="flex flex-col items-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary)] text-xl font-bold text-white">
                    {item.step}
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm text-[var(--color-muted)]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-[var(--color-primary)] py-16">
          <div className="mx-auto max-w-3xl px-4 text-center text-white lg:px-8">
            <h2 className="text-3xl font-bold">Ready to start hosting?</h2>
            <p className="mt-3 text-white/80">
              List your property, vehicle, or service and reach thousands of travelers.
            </p>
            <Link
              href="/register"
              className="mt-6 inline-block rounded-[var(--radius-md)] bg-[var(--color-accent)] px-8 py-3 font-semibold text-gray-900 transition hover:bg-amber-400"
            >
              Create Your Account
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
