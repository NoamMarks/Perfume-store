"use client";

import { useState } from "react";
import { useCartStore } from "@/lib/store";
import type { ProductRead } from "@/types/api";

// ============================================================
// SVG Icons
// ============================================================

function MinusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

// ============================================================
// Component
// ============================================================

interface AddToCartModuleProps {
  product: ProductRead;
}

export default function AddToCartModule({ product }: AddToCartModuleProps) {
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const items = useCartStore((s) => s.items);

  const outOfStock = product.stock_quantity === 0;
  const inCart = items.find((i) => i.product.id === product.id);
  const currentInCart = inCart?.quantity ?? 0;
  const maxSelectable = product.stock_quantity - currentInCart;

  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  // Clamp qty to what's actually available
  const effectiveMax = Math.max(maxSelectable, 0);

  function handleDecrement() {
    setQty((q) => Math.max(1, q - 1));
  }

  function handleIncrement() {
    setQty((q) => Math.min(q + 1, effectiveMax));
  }

  function handleAdd() {
    if (outOfStock || qty <= 0) return;
    addItem(product, qty);
    setJustAdded(true);
    setQty(1);

    // Flash the "Added" state, then auto-open drawer
    setTimeout(() => {
      setJustAdded(false);
      openDrawer();
    }, 600);
  }

  // ---- Out of stock state ----
  if (outOfStock) {
    return (
      <div id="add-to-cart-module" className="mt-8 space-y-4">
        <div className="flex items-center gap-3 rounded-sm border border-white/10 bg-white/[0.02] px-5 py-4">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted/60 flex-shrink-0" aria-hidden="true">
            <circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
          </svg>
          <div>
            <p className="text-sm font-medium text-white/60">Currently Unavailable</p>
            <p className="text-xs text-muted mt-0.5">
              This fragrance is temporarily out of stock. Please check back soon.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="add-to-cart-module" className="mt-8 space-y-4">
      {/* Stock indicator */}
      <div className="flex items-center gap-2">
        <span className={`h-1.5 w-1.5 rounded-full ${
          product.stock_quantity > 10 ? "bg-emerald-400" :
          product.stock_quantity > 3 ? "bg-amber-400" : "bg-red-400"
        }`} />
        <span className="text-xs text-muted">
          {product.stock_quantity > 10
            ? "In Stock"
            : product.stock_quantity > 3
              ? `Only ${product.stock_quantity} left`
              : `Last ${product.stock_quantity} remaining`}
        </span>
      </div>

      {/* Quantity selector + Add to Cart */}
      <div className="flex items-stretch gap-3">
        {/* Quantity selector */}
        <div className="flex items-center border border-gold/15 rounded-sm">
          <button
            id="pdp-qty-minus"
            onClick={handleDecrement}
            disabled={qty <= 1}
            className="flex h-12 w-10 items-center justify-center text-muted transition-colors
                       hover:text-gold disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label="Decrease quantity"
          >
            <MinusIcon />
          </button>
          <span
            className="flex h-12 w-10 items-center justify-center border-x border-gold/15
                       bg-surface-dark text-sm font-medium text-white/80"
          >
            {qty}
          </span>
          <button
            id="pdp-qty-plus"
            onClick={handleIncrement}
            disabled={qty >= effectiveMax}
            className="flex h-12 w-10 items-center justify-center text-muted transition-colors
                       hover:text-gold disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label="Increase quantity"
          >
            <PlusIcon />
          </button>
        </div>

        {/* Add to Cart button */}
        <button
          id="pdp-add-to-cart"
          onClick={handleAdd}
          disabled={justAdded || effectiveMax <= 0}
          className={`btn-gold flex-1 h-12 text-xs ${
            justAdded ? "!bg-emerald-500 !text-white" : ""
          } ${effectiveMax <= 0 && !justAdded ? "!opacity-50" : ""}`}
        >
          {justAdded ? (
            <>
              <CheckIcon />
              Added to Bag
            </>
          ) : effectiveMax <= 0 ? (
            "Maximum in Bag"
          ) : (
            <>
              <BagIcon />
              Add to Bag — ${(product.price * qty).toFixed(2)}
            </>
          )}
        </button>
      </div>

      {/* Already in cart note */}
      {currentInCart > 0 && !justAdded && (
        <p className="text-xs text-muted/60">
          You already have {currentInCart} in your bag.
        </p>
      )}
    </div>
  );
}
