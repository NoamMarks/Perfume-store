"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useCartStore } from "@/lib/store";
import type { CartItem } from "@/lib/store";

// ============================================================
// SVG Icons
// ============================================================

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-muted/30" aria-hidden="true">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
    </svg>
  );
}

// ============================================================
// Cart Item Row
// ============================================================

function CartItemRow({ item }: { item: CartItem }) {
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const { product, quantity } = item;
  const lineTotal = product.price * quantity;
  const atMax = quantity >= product.stock_quantity;

  return (
    <div
      id={`cart-item-${product.id}`}
      className="group flex gap-3.5 border-b border-gold/[0.06] py-4 last:border-b-0"
    >
      {/* Thumbnail */}
      <div className="relative h-20 w-16 flex-shrink-0 overflow-hidden rounded-sm bg-surface-light">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="64px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 48 48" fill="none" className="text-muted/20" aria-hidden="true">
              <rect x="18" y="4" width="12" height="5" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <rect x="20" y="9" width="8" height="3" stroke="currentColor" strokeWidth="1" />
              <path d="M14 16C14 13.79 15.79 12 18 12H30C32.21 12 34 13.79 34 16V40C34 42.76 31.76 45 29 45H19C16.24 45 14 42.76 14 40V16Z" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col justify-between min-w-0">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted">
            {product.brand}
          </p>
          <p className="mt-0.5 text-sm font-medium leading-snug text-white/90 truncate">
            {product.name}
          </p>
        </div>

        {/* Quantity + Price row */}
        <div className="flex items-center justify-between gap-2 mt-1.5">
          {/* Quantity adjuster */}
          <div className="flex items-center gap-0">
            <button
              id={`cart-qty-minus-${product.id}`}
              onClick={() => updateQuantity(product.id, quantity - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-l-sm border border-gold/15
                         text-muted transition-colors hover:border-gold/30 hover:text-gold"
              aria-label={`Decrease quantity of ${product.name}`}
            >
              <MinusIcon />
            </button>
            <span className="flex h-7 w-8 items-center justify-center border-y border-gold/15
                            bg-surface-dark text-xs font-medium text-white/80">
              {quantity}
            </span>
            <button
              id={`cart-qty-plus-${product.id}`}
              onClick={() => updateQuantity(product.id, quantity + 1)}
              disabled={atMax}
              className="flex h-7 w-7 items-center justify-center rounded-r-sm border border-gold/15
                         text-muted transition-colors
                         hover:border-gold/30 hover:text-gold
                         disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:border-gold/15 disabled:hover:text-muted"
              aria-label={`Increase quantity of ${product.name}`}
            >
              <PlusIcon />
            </button>
          </div>

          {/* Line total */}
          <p className="text-sm font-light tracking-wide text-gold whitespace-nowrap">
            ${lineTotal.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Remove button */}
      <button
        id={`cart-remove-${product.id}`}
        onClick={() => removeItem(product.id)}
        className="flex-shrink-0 self-start p-1 text-muted/40 transition-colors hover:text-red-400"
        aria-label={`Remove ${product.name} from cart`}
      >
        <TrashIcon />
      </button>
    </div>
  );
}

// ============================================================
// Cart Drawer
// ============================================================

export default function CartDrawer() {
  const isOpen = useCartStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal);
  const totalUnits = useCartStore((s) => s.totalUnits);

  // ---- Hydration guard ----
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (!mounted) return;
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, mounted]);

  // Close drawer on Escape key
  useEffect(() => {
    if (!isOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeDrawer();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, closeDrawer]);

  if (!mounted) return null;

  const unitCount = totalUnits();
  const sub = subtotal();

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm transition-opacity duration-300
          ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        id="cart-drawer"
        role="dialog"
        aria-label="Shopping bag"
        aria-modal={isOpen}
        className={`fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col
          border-l border-gold/10 bg-surface
          transform transition-transform duration-300 ease-out
          ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* ---- Header ---- */}
        <div className="flex h-16 flex-shrink-0 items-center justify-between border-b border-gold/[0.08] px-5">
          <div className="flex items-center gap-2.5">
            <h2 className="font-serif text-lg font-medium">Shopping Bag</h2>
            {unitCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold/15 px-1.5 text-[10px] font-semibold text-gold">
                {unitCount}
              </span>
            )}
          </div>
          <button
            id="cart-drawer-close"
            onClick={closeDrawer}
            className="p-1.5 text-muted transition-colors hover:text-gold"
            aria-label="Close shopping bag"
          >
            <CloseIcon />
          </button>
        </div>

        {/* ---- Content ---- */}
        {items.length === 0 ? (
          /* Empty state */
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-5">
            <BagIcon />
            <p className="font-serif text-lg text-white/50">Your bag is empty</p>
            <p className="text-center text-sm text-muted">
              Discover our collection and find the perfect fragrance.
            </p>
            <button
              onClick={closeDrawer}
              className="btn-outline mt-2 text-xs"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            {/* Scrollable item list */}
            <div className="flex-1 overflow-y-auto px-5 scrollbar-thin">
              {items.map((item) => (
                <CartItemRow key={item.product.id} item={item} />
              ))}
            </div>

            {/* ---- Footer ---- */}
            <div className="flex-shrink-0 border-t border-gold/[0.08] bg-surface-dark px-5 pb-5 pt-4">
              {/* Subtotal */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm uppercase tracking-[0.15em] text-muted">
                  Subtotal
                </span>
                <span className="text-lg font-light tracking-wide text-gold">
                  ${sub.toFixed(2)}
                </span>
              </div>

              <p className="mb-4 text-[11px] text-muted/60 leading-relaxed">
                Shipping and taxes calculated at checkout. Final total is verified server-side.
              </p>

              {/* CTA */}
              <Link
                href="/checkout"
                id="cart-checkout-btn"
                onClick={closeDrawer}
                className="btn-gold w-full justify-center gap-2.5"
              >
                <LockIcon />
                Proceed to Secure Checkout
                <ArrowIcon />
              </Link>

              {/* Continue shopping */}
              <button
                onClick={closeDrawer}
                className="mt-3 w-full text-center text-xs text-muted/60 transition-colors hover:text-gold/80"
              >
                Continue Shopping
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
