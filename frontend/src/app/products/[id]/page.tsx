import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import api from "@/lib/apiClient";
import { ApiClientError } from "@/lib/apiClient";
import FragrancePyramid from "@/components/FragrancePyramid";
import AddToCartModule from "@/components/AddToCartModule";

// ============================================================
// Types
// ============================================================

interface PDPProps {
  params: { id: string };
}

// ============================================================
// Dynamic Metadata (SEO)
// ============================================================

export async function generateMetadata({ params }: PDPProps): Promise<Metadata> {
  const id = Number(params.id);
  if (Number.isNaN(id)) return { title: "Product Not Found" };

  try {
    const product = await api.products.get(id);
    return {
      title: `${product.name} by ${product.brand}`,
      description:
        product.description ||
        `Shop ${product.name} — ${product.concentration} by ${product.brand}. ${product.top_notes ? `Top notes: ${product.top_notes}.` : ""}`,
    };
  } catch {
    return { title: "Product Not Found" };
  }
}

// ============================================================
// Page Component (Server)
// ============================================================

export default async function ProductDetailPage({ params }: PDPProps) {
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  let product;
  try {
    product = await api.products.get(id);
  } catch (err) {
    // 404 from the API → show not-found page
    if (err instanceof ApiClientError && err.status === 404) notFound();
    // Network-level failures (backend offline) → degrade to not-found
    if (!(err instanceof ApiClientError)) notFound();
    // Any other API error (5xx, etc.) → bubble up
    throw err;
  }

  return (
    <section className="bg-surface-dark py-10 lg:py-16">
      {/* Top glow */}
      <div className="pointer-events-none absolute inset-x-0 top-[var(--nav-height)] h-40 bg-hero-glow opacity-15" />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        {/* ---- Breadcrumbs ---- */}
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex items-center gap-2 text-xs text-muted">
            <li>
              <Link href="/" className="transition-colors hover:text-gold-light">
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="text-gold/30">/</li>
            <li>
              <Link href="/products" className="transition-colors hover:text-gold-light">
                Collection
              </Link>
            </li>
            <li aria-hidden="true" className="text-gold/30">/</li>
            <li className="text-gold truncate max-w-[200px]">{product.name}</li>
          </ol>
        </nav>

        {/* ---- Split layout ---- */}
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* LEFT — Image */}
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-surface-light lg:sticky lg:top-[calc(var(--nav-height)+2rem)] lg:self-start">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={`${product.brand} — ${product.name}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                quality={90}
              />
            ) : (
              <div className="img-placeholder h-full w-full">
                <svg width="80" height="80" viewBox="0 0 48 48" fill="none" className="opacity-15" aria-hidden="true">
                  <rect x="18" y="4" width="12" height="5" rx="2" stroke="currentColor" strokeWidth="1.5" />
                  <rect x="20" y="9" width="8" height="3" stroke="currentColor" strokeWidth="1" />
                  <path d="M14 16C14 13.79 15.79 12 18 12H30C32.21 12 34 13.79 34 16V40C34 42.76 31.76 45 29 45H19C16.24 45 14 42.76 14 40V16Z" stroke="currentColor" strokeWidth="1.5" />
                  <line x1="18" y1="20" x2="30" y2="20" stroke="currentColor" strokeWidth="1" opacity="0.5" />
                </svg>
              </div>
            )}

            {/* Concentration badge */}
            <span className="absolute bottom-4 left-4 rounded-sm bg-surface-dark/80 px-3 py-1.5
                           text-xs font-medium uppercase tracking-[0.15em] text-gold backdrop-blur-sm">
              {product.concentration}
            </span>
          </div>

          {/* RIGHT — Purchase info */}
          <div className="flex flex-col">
            {/* Brand */}
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold/70">
              {product.brand}
            </p>

            {/* Product name */}
            <h1 className="mt-2 font-serif text-3xl font-medium leading-snug sm:text-4xl">
              {product.name}
            </h1>

            {/* Concentration */}
            <p className="mt-2 text-sm text-muted">{product.concentration}</p>

            {/* Divider */}
            <div className="my-5 h-px bg-gold/10" />

            {/* Price */}
            <p className="text-3xl font-light tracking-wide text-gold">
              ${product.price.toFixed(2)}
            </p>

            {/* Description */}
            {product.description && (
              <p className="mt-6 text-sm leading-relaxed text-white/60">
                {product.description}
              </p>
            )}

            {/* ---- Add to Cart Module ---- */}
            <AddToCartModule product={product} />

            {/* ---- Value props ---- */}
            <div className="mt-8 space-y-3 border-t border-gold/[0.06] pt-6">
              {[
                {
                  icon: (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="1" y="3" width="15" height="13" /><polygon points="16 8 20 8 23 11 23 16 16 16 16 8" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" />
                    </svg>
                  ),
                  text: "Free shipping on orders over $100",
                },
                {
                  icon: (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  ),
                  text: "100% authentic, sourced directly",
                },
                {
                  icon: (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 12V22H4V12" /><path d="M22 7H2v5h20V7z" /><path d="M12 22V7" /><path d="M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" />
                    </svg>
                  ),
                  text: "Luxury gift packaging included",
                },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-3">
                  <span className="flex-shrink-0 text-gold/50">{item.icon}</span>
                  <p className="text-xs text-muted">{item.text}</p>
                </div>
              ))}
            </div>

            {/* ---- Fragrance Pyramid ---- */}
            <FragrancePyramid
              topNotes={product.top_notes}
              heartNotes={product.heart_notes}
              baseNotes={product.base_notes}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
