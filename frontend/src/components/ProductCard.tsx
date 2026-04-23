"use client";

import Image from "next/image";

import type { ProductRead } from "@/types/api";
import { useCartStore } from "@/lib/store";

// ============================================================
// SVG icons
// ============================================================

function PlusIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

// ============================================================
// Component
// ============================================================

interface ProductCardProps {
  product: ProductRead;
}

export default function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const items = useCartStore((s) => s.items);

  const inCart = items.some((i) => i.product.id === product.id);
  const outOfStock = product.stock_quantity === 0;

  function handleAdd() {
    if (outOfStock) return;
    addItem(product);
  }

  return (
    <article
      id={`product-card-${product.id}`}
      className="group relative flex flex-col overflow-hidden rounded-sm
                 border border-gold/[0.06] bg-surface
                 transition-all duration-500 ease-out
                 hover:border-gold/20 hover:shadow-2xl hover:shadow-gold/5"
    >
      {/* ---- Image ---- */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface-light">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={`${product.brand} — ${product.name}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          /* Elegant placeholder */
          <div className="img-placeholder h-full w-full">
            <svg
              width="48"
              height="48"
              viewBox="0 0 48 48"
              fill="none"
              className="opacity-20"
              aria-hidden="true"
            >
              <rect x="18" y="4" width="12" height="5" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <rect x="20" y="9" width="8" height="3" stroke="currentColor" strokeWidth="1" />
              <path
                d="M14 16C14 13.79 15.79 12 18 12H30C32.21 12 34 13.79 34 16V40C34 42.76 31.76 45 29 45H19C16.24 45 14 42.76 14 40V16Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <line x1="18" y1="20" x2="30" y2="20" stroke="currentColor" strokeWidth="1" opacity="0.5" />
            </svg>
          </div>
        )}

        {/* Out of stock overlay */}
        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
              Sold Out
            </span>
          </div>
        )}

        {/* Concentration badge */}
        <span
          className="absolute bottom-3 left-3 rounded-sm bg-surface-dark/80 px-2.5 py-1
                     text-[10px] font-medium uppercase tracking-[0.15em] text-gold backdrop-blur-sm"
        >
          {product.concentration}
        </span>
      </div>

      {/* ---- Info ---- */}
      <div className="flex flex-1 flex-col gap-2 p-4 pt-3.5">
        {/* Brand */}
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted">
          {product.brand}
        </p>

        {/* Name */}
        <h3 className="font-serif text-base font-medium leading-snug text-white/90 line-clamp-2">
          {product.name}
        </h3>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Price + CTA row */}
        <div className="flex items-end justify-between gap-3 pt-2">
          <p className="text-lg font-light tracking-wide text-gold">
            ${product.price.toFixed(2)}
          </p>

          <button
            id={`add-to-cart-${product.id}`}
            onClick={handleAdd}
            disabled={outOfStock}
            className={`flex h-9 items-center gap-1.5 rounded-sm px-3
                       text-xs font-medium uppercase tracking-wider
                       transition-all duration-300 ease-out
                       ${
                         outOfStock
                           ? "cursor-not-allowed border border-white/10 text-white/30"
                           : inCart
                             ? "border border-gold bg-gold/10 text-gold"
                             : "border border-gold/40 text-gold hover:border-gold hover:bg-gold/10"
                       }`}
            aria-label={
              outOfStock
                ? `${product.name} is out of stock`
                : inCart
                  ? `${product.name} is in your cart`
                  : `Add ${product.name} to cart`
            }
          >
            {outOfStock ? (
              "Sold Out"
            ) : inCart ? (
              <>
                <CheckIcon />
                <span>Added</span>
              </>
            ) : (
              <>
                <PlusIcon />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
