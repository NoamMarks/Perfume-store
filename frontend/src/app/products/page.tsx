import Link from "next/link";
import type { Metadata } from "next";

import api from "@/lib/apiClient";
import ProductGrid from "@/components/ProductGrid";

// ============================================================
// SEO
// ============================================================

export const metadata: Metadata = {
  title: "Collection",
  description:
    "Browse our full catalog of luxury niche fragrances. Filter by brand, concentration, and price.",
};

// ============================================================
// Types
// ============================================================

interface CatalogPageProps {
  searchParams: {
    brand?: string;
    concentration?: string;
    min_price?: string;
    max_price?: string;
    search?: string;
    limit?: string;
    offset?: string;
  };
}

// ============================================================
// Data fetching
// ============================================================

async function getCatalog(params: CatalogPageProps["searchParams"]) {
  try {
    return await api.products.list({
      brand: params.brand,
      concentration: params.concentration,
      min_price: params.min_price ? Number(params.min_price) : undefined,
      max_price: params.max_price ? Number(params.max_price) : undefined,
      search: params.search,
      limit: params.limit ? Number(params.limit) : 20,
      offset: params.offset ? Number(params.offset) : 0,
    });
  } catch {
    return { items: [], total: 0, limit: 20, offset: 0 };
  }
}

// ============================================================
// Active filter pills
// ============================================================

function ActiveFilters({
  searchParams,
}: {
  searchParams: CatalogPageProps["searchParams"];
}) {
  const filters: { key: string; label: string; value: string }[] = [];

  if (searchParams.brand)
    filters.push({ key: "brand", label: "Brand", value: searchParams.brand });
  if (searchParams.concentration)
    filters.push({
      key: "concentration",
      label: "Type",
      value: searchParams.concentration,
    });
  if (searchParams.search)
    filters.push({
      key: "search",
      label: "Search",
      value: searchParams.search,
    });
  if (searchParams.min_price)
    filters.push({
      key: "min_price",
      label: "Min Price",
      value: `$${searchParams.min_price}`,
    });
  if (searchParams.max_price)
    filters.push({
      key: "max_price",
      label: "Max Price",
      value: `$${searchParams.max_price}`,
    });

  if (filters.length === 0) return null;

  // Build URL without the removed filter
  function removeFilterUrl(keyToRemove: string) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (key !== keyToRemove && value) {
        params.set(key, value);
      }
    }
    const qs = params.toString();
    return `/products${qs ? `?${qs}` : ""}`;
  }

  return (
    <div className="mb-8 flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs uppercase tracking-[0.2em] text-muted">
        Filters:
      </span>
      {filters.map((f) => (
        <Link
          key={f.key}
          href={removeFilterUrl(f.key)}
          className="group flex items-center gap-1.5 rounded-sm border border-gold/20 bg-gold/5
                     px-3 py-1 text-xs text-gold transition-all hover:border-gold/40 hover:bg-gold/10"
        >
          <span className="text-gold/60">{f.label}:</span>
          <span>{f.value}</span>
          {/* X icon */}
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="ml-0.5 opacity-40 transition-opacity group-hover:opacity-100"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </Link>
      ))}
      <Link
        href="/products"
        className="ml-2 text-xs text-muted/60 transition-colors hover:text-gold/80"
      >
        Clear all
      </Link>
    </div>
  );
}

// ============================================================
// Page
// ============================================================

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const catalog = await getCatalog(searchParams);

  return (
    <section className="bg-surface-dark py-14 lg:py-20">
      {/* Top glow */}
      <div className="pointer-events-none absolute inset-x-0 top-[var(--nav-height)] h-40 bg-hero-glow opacity-20" />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        {/* ---- Header ---- */}
        <div className="mb-10">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-2 text-xs text-muted">
              <li>
                <Link
                  href="/"
                  className="transition-colors hover:text-gold-light"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-gold/30">
                /
              </li>
              <li className="text-gold">Collection</li>
            </ol>
          </nav>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-serif text-3xl font-medium sm:text-4xl">
                {searchParams.search
                  ? `Results for "${searchParams.search}"`
                  : searchParams.brand
                    ? searchParams.brand
                    : "Our Collection"}
              </h1>
              <p className="mt-2 text-sm text-muted">
                {catalog.total}{" "}
                {catalog.total === 1 ? "fragrance" : "fragrances"} available
              </p>
            </div>

            {/* Results count badge */}
            <div className="flex items-center gap-2 rounded-sm border border-gold/10 px-3 py-1.5 text-xs text-muted">
              <span>
                Showing{" "}
                <span className="text-gold">
                  {Math.min(catalog.items.length, catalog.total)}
                </span>{" "}
                of <span className="text-gold">{catalog.total}</span>
              </span>
            </div>
          </div>
        </div>

        {/* ---- Active filters ---- */}
        <ActiveFilters searchParams={searchParams} />

        {/* ---- Product grid ---- */}
        <ProductGrid products={catalog.items} />

        {/* ---- Pagination hint ---- */}
        {catalog.total > catalog.items.length && (
          <div className="mt-14 flex justify-center">
            <Link
              href={`/products?${new URLSearchParams({
                ...searchParams,
                offset: String(catalog.offset + catalog.limit),
              }).toString()}`}
              className="btn-outline"
            >
              Load More
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
