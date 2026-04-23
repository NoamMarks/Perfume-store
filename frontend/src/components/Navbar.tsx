"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useCartStore } from "@/lib/store";

// ============================================================
// SVG Icons (inline to avoid extra dependencies)
// ============================================================

function LogoIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Stylised perfume bottle silhouette */}
      <rect x="10" y="2" width="8" height="3" rx="1" fill="currentColor" opacity="0.6" />
      <rect x="12" y="5" width="4" height="2" fill="currentColor" opacity="0.4" />
      <path
        d="M8 9C8 7.89543 8.89543 7 10 7H18C19.1046 7 20 7.89543 20 9V24C20 25.6569 18.6569 27 17 27H11C9.34315 27 8 25.6569 8 24V9Z"
        fill="currentColor"
        opacity="0.85"
      />
      <rect x="10" y="11" width="8" height="1" fill="var(--color-bg)" opacity="0.2" />
    </svg>
  );
}

function CartIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 01-8 0" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="4" y1="7" x2="20" y2="7" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="17" x2="20" y2="17" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

// ============================================================
// Navigation links
// ============================================================

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Collection" },
] as const;

// ============================================================
// Component
// ============================================================

export default function Navbar() {
  const pathname = usePathname();
  const totalUnits = useCartStore((s) => s.totalUnits);
  const toggleDrawer = useCartStore((s) => s.toggleDrawer);
  const [mobileOpen, setMobileOpen] = useState(false);

  // ---- Hydration guard for the cart badge ----
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Close mobile menu on route change
  useEffect(() => setMobileOpen(false), [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const cartCount = mounted ? totalUnits() : 0;

  return (
    <>
      <header
        id="main-navbar"
        className="glass fixed inset-x-0 top-0 z-50 h-[var(--nav-height)]"
      >
        <nav className="mx-auto flex h-full max-w-7xl items-center justify-between px-5 lg:px-8">
          {/* ---- Logo ---- */}
          <Link
            href="/"
            id="nav-logo"
            className="group flex items-center gap-2.5 text-gold transition-opacity hover:opacity-80"
          >
            <LogoIcon />
            <span className="font-serif text-lg font-semibold tracking-[0.15em] uppercase">
              DELUXE SENSE
            </span>
          </Link>

          {/* ---- Desktop nav links ---- */}
          <ul className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`relative text-sm uppercase tracking-[0.2em] transition-colors duration-300
                      ${isActive ? "text-gold" : "text-muted hover:text-gold-light"}`}
                  >
                    {link.label}
                    {/* Active indicator */}
                    {isActive && (
                      <span className="absolute -bottom-1 left-0 h-px w-full bg-gold" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* ---- Right side: Cart + Mobile toggle ---- */}
          <div className="flex items-center gap-4">
            {/* Cart */}
            <button
              id="nav-cart"
              onClick={toggleDrawer}
              className="relative p-2 text-muted transition-colors hover:text-gold"
              aria-label={`Shopping bag${cartCount > 0 ? `, ${cartCount} items` : ""}`}
            >
              <CartIcon />
              {cartCount > 0 && (
                <span
                  className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center
                             rounded-full bg-gold px-1 text-[10px] font-bold text-surface-dark
                             animate-badge-pop"
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>

            {/* Mobile hamburger */}
            <button
              id="nav-mobile-toggle"
              className="p-2 text-muted transition-colors hover:text-gold md:hidden"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </nav>
      </header>

      {/* ---- Mobile slide-out menu ---- */}
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 md:hidden
          ${mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        className={`fixed right-0 top-0 z-40 h-full w-72 bg-surface border-l border-gold/10
          transform transition-transform duration-300 ease-out md:hidden
          ${mobileOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex h-[var(--nav-height)] items-center justify-end px-5">
          <button
            className="p-2 text-muted hover:text-gold"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <CloseIcon />
          </button>
        </div>

        <ul className="flex flex-col gap-1 px-5">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`block rounded-sm px-4 py-3 text-sm uppercase tracking-[0.2em] transition-colors
                    ${isActive ? "bg-gold/10 text-gold" : "text-muted hover:bg-gold/5 hover:text-gold-light"}`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
