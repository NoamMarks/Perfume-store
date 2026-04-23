import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

import api from "@/lib/apiClient";
import ProductGrid from "@/components/ProductGrid";

// ============================================================
// SEO
// ============================================================

export const metadata: Metadata = {
  title: "Deluxe Sense - Luxury Niche Fragrances",
  description:
    "Deluxe Sense — a curated collection of niche and luxury fragrances. From rare oud compositions to delicate floral blends, every scent tells a story.",
};

// ============================================================
// Data fetching
// ============================================================

async function getFeaturedProducts() {
  try {
    const page = await api.products.list({ limit: 8 });
    return page.items;
  } catch {
    // Backend not running or no products — degrade gracefully
    return [];
  }
}

// ============================================================
// Page
// ============================================================

export default async function HomePage() {
  const featured = await getFeaturedProducts();

  return (
    <>
      {/* ============================================================
          HERO SECTION
          ============================================================ */}
      <section
        id="hero"
        className="relative flex min-h-[85vh] items-center overflow-hidden"
      >
        {/* Background image */}
        <div className="absolute inset-0">
          <Image
            src="/hero.png"
            alt="Luxury perfume bottles with golden lighting"
            fill
            priority
            className="object-cover object-center"
            quality={90}
          />
          {/* Dark gradient overlay for legibility */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/30" />
          {/* Bottom fade to dark bg */}
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-surface-dark to-transparent" />
          {/* Subtle gold glow */}
          <div className="absolute inset-0 bg-hero-glow opacity-40" />
        </div>

        {/* Content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 lg:px-8">
          <div className="max-w-2xl">
            {/* Eyebrow */}
            <p className="animate-fade-in text-xs font-semibold uppercase tracking-[0.35em] text-gold opacity-0">
              Welcome to Deluxe Sense
            </p>

            {/* Headline */}
            <h1
              className="mt-5 animate-slide-up font-serif text-5xl font-medium leading-[1.1] opacity-0 sm:text-6xl lg:text-7xl"
              style={{ animationDelay: "0.15s" }}
            >
              Discover the{" "}
              <span className="text-gradient-gold">Art of Scent</span>
            </h1>

            {/* Subline */}
            <p
              className="mt-6 max-w-lg animate-slide-up text-base leading-relaxed text-white/60 opacity-0 sm:text-lg"
              style={{ animationDelay: "0.35s" }}
            >
              From rare oud compositions to delicate floral blends — every
              bottle in our collection tells a story worth wearing.
            </p>

            {/* CTAs */}
            <div
              className="mt-10 flex flex-wrap gap-4 animate-slide-up opacity-0"
              style={{ animationDelay: "0.5s" }}
            >
              <Link href="/products" className="btn-gold">
                Explore Collection
              </Link>
              <Link href="#featured" className="btn-outline">
                Featured Picks
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative bottom border accent */}
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
      </section>

      {/* ============================================================
          FEATURED PRODUCTS
          ============================================================ */}
      <section
        id="featured"
        className="relative bg-surface-dark py-20 lg:py-28"
      >
        {/* Subtle top glow */}
        <div className="absolute inset-x-0 top-0 h-40 bg-hero-glow opacity-30" />

        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          {/* Section header */}
          <div className="mb-12 flex flex-col items-center text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-gold/60">
              Handpicked for You
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium sm:text-4xl">
              Featured Fragrances
            </h2>
            <div className="mt-4 h-px w-16 bg-gold/40" />
          </div>

          {/* Product grid */}
          {featured.length > 0 ? (
            <ProductGrid products={featured} />
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <p className="font-serif text-lg text-white/40">
                Our collection is being prepared…
              </p>
              <p className="mt-2 text-sm text-muted">
                Check back soon or ensure the backend is running on{" "}
                <code className="rounded bg-surface px-1.5 py-0.5 text-xs text-gold/80">
                  localhost:8000
                </code>
              </p>
            </div>
          )}

          {/* View all CTA */}
          {featured.length > 0 && (
            <div className="mt-14 flex justify-center">
              <Link href="/products" className="btn-outline">
                View Full Collection
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ============================================================
          SECONDARY CTA / VALUE PROPS
          ============================================================ */}
      <section className="border-t border-gold/10 bg-surface py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:grid-cols-3 lg:px-8">
          {[
            {
              icon: (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 12V22H4V12" /><path d="M22 7H2v5h20V7z" /><path d="M12 22V7" /><path d="M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" />
                </svg>
              ),
              title: "Luxury Packaging",
              desc: "Every order arrives in our signature matte-black gift box.",
            },
            {
              icon: (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="1" y="3" width="15" height="13" /><polygon points="16 8 20 8 23 11 23 16 16 16 16 8" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" />
                </svg>
              ),
              title: "Free Shipping",
              desc: "Complimentary delivery on all orders over $100.",
            },
            {
              icon: (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              ),
              title: "Authenticity Guaranteed",
              desc: "100% genuine fragrances sourced directly from the house.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex flex-col items-center text-center"
            >
              <div className="mb-4 text-gold">{item.icon}</div>
              <h3 className="font-serif text-lg font-medium">{item.title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
