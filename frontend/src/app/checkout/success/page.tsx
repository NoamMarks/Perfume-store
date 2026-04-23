"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";

import { useCartStore } from "@/lib/store";

// ============================================================
// SVG Icons
// ============================================================

function CheckCircleIcon() {
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 24 24"
      fill="none"
      className="text-emerald-400"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="1.5"
        className="opacity-20"
      />
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="63"
        strokeDashoffset="63"
        className="animate-[drawCircle_0.8s_ease-out_0.3s_forwards]"
      />
      <polyline
        points="8 12 11 15 16 9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="20"
        strokeDashoffset="20"
        className="animate-[drawCheck_0.5s_ease-out_0.9s_forwards]"
      />
    </svg>
  );
}

function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0L14.59 8.41L23 12L14.59 15.59L12 24L9.41 15.59L1 12L9.41 8.41L12 0Z" />
    </svg>
  );
}

// ============================================================
// Inner component (needs useSearchParams inside Suspense)
// ============================================================

function SuccessContent() {
  const searchParams = useSearchParams();
  const clearCart = useCartStore((s) => s.clearCart);

  // Grab the PayPal token from the URL for reference display
  const token = searchParams.get("token") ?? undefined;

  // ---- Clear cart exactly once on mount ----
  const didClear = useRef(false);
  useEffect(() => {
    if (!didClear.current) {
      didClear.current = true;
      clearCart();
    }
  }, [clearCart]);

  return (
    <section className="bg-surface-dark py-20 lg:py-28">
      {/* Decorative sparkles */}
      <div className="pointer-events-none absolute inset-x-0 top-[var(--nav-height)] h-60 bg-hero-glow opacity-25" />

      <div className="relative mx-auto max-w-lg px-5 text-center">
        {/* Decorative sparkles */}
        <div className="relative mx-auto mb-6 w-fit">
          <SparkleIcon className="absolute -left-5 -top-3 text-gold/30 animate-pulse" />
          <SparkleIcon className="absolute -right-4 top-0 text-gold/20 animate-pulse [animation-delay:0.5s]" />
          <SparkleIcon className="absolute -bottom-2 -left-3 text-gold/15 animate-pulse [animation-delay:1s]" />
          <CheckCircleIcon />
        </div>

        {/* Headline */}
        <h1 className="font-serif text-3xl font-medium sm:text-4xl animate-fade-in">
          Order Confirmed
        </h1>

        <p className="mt-4 text-base leading-relaxed text-white/60 animate-slide-up opacity-0"
           style={{ animationDelay: "0.2s" }}>
          Thank you for your purchase! Your exquisite fragrances are being
          carefully prepared and will be on their way shortly.
        </p>

        {/* Reference number */}
        {token && (
          <div
            className="mx-auto mt-8 max-w-sm rounded-sm border border-gold/[0.1] bg-surface px-6 py-4
                       animate-slide-up opacity-0"
            style={{ animationDelay: "0.4s" }}
          >
            <p className="text-[10px] uppercase tracking-[0.25em] text-muted mb-1.5">
              Reference Number
            </p>
            <p className="font-mono text-sm text-gold break-all">
              {token}
            </p>
          </div>
        )}

        {/* Next steps */}
        <div
          className="mt-8 space-y-2 text-sm text-muted animate-slide-up opacity-0"
          style={{ animationDelay: "0.6s" }}
        >
          <p>A confirmation email will be sent to your PayPal address.</p>
          <p className="text-muted/50 text-xs">
            If you have any questions about your order, please contact our support team.
          </p>
        </div>

        {/* CTAs */}
        <div
          className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center
                     animate-slide-up opacity-0"
          style={{ animationDelay: "0.8s" }}
        >
          <Link href="/products" className="btn-gold px-8">
            Continue Shopping
          </Link>
          <Link href="/" className="btn-outline px-8">
            Back to Home
          </Link>
        </div>

        {/* Gold divider */}
        <div className="mx-auto mt-14 h-px w-32 bg-gradient-to-r from-transparent via-gold/30 to-transparent" />

        <p className="mt-6 text-xs text-muted/30">
          Deluxe Sense — Every scent tells a story.
        </p>
      </div>
    </section>
  );
}

// ============================================================
// Page (wrapped in Suspense for useSearchParams)
// ============================================================

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <section className="flex min-h-[60vh] items-center justify-center bg-surface-dark">
          <div className="animate-spin">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" className="opacity-20" />
              <path d="M12 2a10 10 0 019.95 9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="text-gold" />
            </svg>
          </div>
        </section>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
