"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import api, { ApiClientError } from "@/lib/apiClient";
import { useCartStore } from "@/lib/store";
import type { InsufficientStockDetail } from "@/types/api";

// ============================================================
// SVG Icons
// ============================================================

function LockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="opacity-20" />
      <path d="M12 2a10 10 0 019.95 9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function PayPalLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7.076 21.337H2.47a.641.641 0 01-.633-.74L4.944 2.45a.77.77 0 01.76-.65h6.274c2.09 0 3.564.44 4.39 1.306.783.822 1.04 1.997.764 3.494l-.012.068v.606l.472.267a3.3 3.3 0 011.17 1.015c.342.476.534 1.063.57 1.745.038.7-.08 1.514-.35 2.42-.31 1.04-.8 1.944-1.456 2.68a5.247 5.247 0 01-2.098 1.512c-.782.33-1.682.497-2.674.497H12.14a.95.95 0 00-.938.803l-.035.2-.594 3.762-.027.145a.95.95 0 01-.938.803H7.076z" opacity="0.85" />
      <path d="M19.331 7.768c-.014.094-.03.19-.048.288-1.112 5.707-4.92 7.68-9.783 7.68H7.02a1.2 1.2 0 00-1.185 1.015l-.912 5.783-.258 1.64a.632.632 0 00.625.732h4.388a1.05 1.05 0 001.037-.887l.043-.222.822-5.207.053-.287a1.05 1.05 0 011.037-.887h.653c4.23 0 7.54-1.717 8.51-6.686.405-2.079.196-3.813-.878-5.032a4.17 4.17 0 00-1.196-.929z" opacity="0.65" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-muted/25" aria-hidden="true">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" />
    </svg>
  );
}

// ============================================================
// Component
// ============================================================

export default function CheckoutPage() {
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal);
  const toCartItemsIn = useCartStore((s) => s.toCartItemsIn);
  const removeItem = useCartStore((s) => s.removeItem);

  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Hydration guard
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center bg-surface-dark">
        <SpinnerIcon />
      </section>
    );
  }

  // ---- Empty cart state ----
  if (items.length === 0) {
    return (
      <section className="bg-surface-dark py-20">
        <div className="mx-auto flex max-w-lg flex-col items-center text-center px-5">
          <BagIcon />
          <h1 className="mt-6 font-serif text-2xl font-medium">Your Bag is Empty</h1>
          <p className="mt-3 text-sm text-muted">
            Add some fragrances to your bag, then come back here to checkout.
          </p>
          <Link href="/products" className="btn-outline mt-8">
            Browse Collection
          </Link>
        </div>
      </section>
    );
  }

  const sub = subtotal();

  // ---- Handle checkout ----
  async function handleCheckout() {
    setLoading(true);
    setError(null);

    const origin = window.location.origin;

    try {
      const response = await api.checkout({
        items: toCartItemsIn(),
        return_url: `${origin}/checkout/success`,
        cancel_url: `${origin}/checkout`,
      });

      // Redirect the user to PayPal's approval page.
      window.location.href = response.approval_url;
    } catch (err) {
      setLoading(false);

      if (err instanceof ApiClientError) {
        // Insufficient stock
        if (
          err.status === 409 &&
          typeof err.body === "object" &&
          err.body !== null &&
          "detail" in err.body
        ) {
          const detail = (err.body as { detail: unknown }).detail;

          if (
            typeof detail === "object" &&
            detail !== null &&
            "error" in detail &&
            (detail as InsufficientStockDetail).error === "insufficient_stock"
          ) {
            const d = detail as InsufficientStockDetail;
            setError(
              `Insufficient stock for one of your items (Product #${d.product_id}). ` +
              `Requested: ${d.requested}, Available: ${d.available}. ` +
              `Please adjust your cart and try again.`
            );
            return;
          }
        }

        // Generic API error
        setError(
          typeof err.body === "object" && err.body !== null && "detail" in err.body
            ? String((err.body as { detail: unknown }).detail)
            : `Checkout failed (HTTP ${err.status}). Please try again.`
        );
        return;
      }

      // Network error
      setError(
        "Could not reach the server. Please ensure the backend is running and try again."
      );
    }
  }

  return (
    <section className="bg-surface-dark py-12 lg:py-20">
      {/* Top glow */}
      <div className="pointer-events-none absolute inset-x-0 top-[var(--nav-height)] h-40 bg-hero-glow opacity-15" />

      <div className="relative mx-auto max-w-3xl px-5 lg:px-8">
        {/* ---- Header ---- */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-2 text-xs text-muted">
            <li>
              <Link href="/" className="transition-colors hover:text-gold-light">Home</Link>
            </li>
            <li aria-hidden="true" className="text-gold/30">/</li>
            <li className="text-gold">Checkout</li>
          </ol>
        </nav>

        <h1 className="font-serif text-3xl font-medium sm:text-4xl">
          Review Your Order
        </h1>
        <p className="mt-2 text-sm text-muted">
          Verify your items below, then proceed to PayPal for secure payment.
        </p>

        {/* ---- Order summary ---- */}
        <div className="mt-10 rounded-sm border border-gold/[0.08] bg-surface">
          {/* Item list */}
          <div className="divide-y divide-gold/[0.06]">
            {items.map((item) => {
              const { product, quantity } = item;
              const lineTotal = product.price * quantity;

              return (
                <div
                  key={product.id}
                  className="flex items-center gap-4 px-5 py-4 sm:px-6"
                >
                  {/* Thumbnail */}
                  <div className="relative h-16 w-12 flex-shrink-0 overflow-hidden rounded-sm bg-surface-light">
                    {product.image_url ? (
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <svg width="16" height="16" viewBox="0 0 48 48" fill="none" className="text-muted/20" aria-hidden="true">
                          <rect x="18" y="4" width="12" height="5" rx="2" stroke="currentColor" strokeWidth="1.5" />
                          <path d="M14 16C14 13.79 15.79 12 18 12H30C32.21 12 34 13.79 34 16V40C34 42.76 31.76 45 29 45H19C16.24 45 14 42.76 14 40V16Z" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Product info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted">
                      {product.brand}
                    </p>
                    <p className="text-sm font-medium text-white/90 truncate">
                      {product.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      Qty: {quantity} × ${product.price.toFixed(2)}
                    </p>
                  </div>

                  {/* Line total + remove */}
                  <div className="flex flex-col items-end gap-1">
                    <p className="text-sm font-light tracking-wide text-gold whitespace-nowrap">
                      ${lineTotal.toFixed(2)}
                    </p>
                    <button
                      onClick={() => removeItem(product.id)}
                      className="text-[10px] text-muted/40 transition-colors hover:text-red-400"
                      aria-label={`Remove ${product.name}`}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-gold/15 to-transparent" />

          {/* Subtotal */}
          <div className="flex items-center justify-between px-5 py-4 sm:px-6">
            <span className="text-sm uppercase tracking-[0.15em] text-muted">
              Subtotal
            </span>
            <span className="text-xl font-light tracking-wide text-gold">
              ${sub.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Fine print */}
        <p className="mt-4 text-[11px] text-muted/50 leading-relaxed">
          Final total including applicable taxes and shipping will be calculated by the server
          and confirmed on PayPal&apos;s secure page. Your cart items are reserved for a limited time.
        </p>

        {/* ---- Error message ---- */}
        {error && (
          <div className="mt-6 rounded-sm border border-red-500/20 bg-red-500/5 px-5 py-4">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {/* ---- CTA ---- */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/products"
            className="text-xs text-muted/60 transition-colors hover:text-gold/80"
          >
            ← Continue Shopping
          </Link>

          <button
            id="checkout-pay-btn"
            onClick={handleCheckout}
            disabled={loading}
            className="btn-gold py-3.5 px-10 text-sm gap-3 sm:min-w-[280px] justify-center"
          >
            {loading ? (
              <>
                <SpinnerIcon />
                Processing…
              </>
            ) : (
              <>
                <PayPalLogo />
                Pay Securely with PayPal
                <LockIcon />
              </>
            )}
          </button>
        </div>

        {/* ---- Trust badges ---- */}
        <div className="mt-10 flex items-center justify-center gap-6 border-t border-gold/[0.06] pt-8">
          {[
            { icon: <ShieldIcon />, label: "Secure Payment" },
            { icon: <LockIcon />, label: "SSL Encrypted" },
          ].map((badge) => (
            <div key={badge.label} className="flex items-center gap-2 text-muted/40">
              {badge.icon}
              <span className="text-[10px] uppercase tracking-wider">{badge.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
