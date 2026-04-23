"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuthStore } from "@/lib/store";

// ============================================================
// Sidebar navigation items
// ============================================================

const NAV_ITEMS = [
  {
    href: "/admin/products",
    label: "Products",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 12V22H4V12" /><path d="M22 7H2v5h20V7z" /><path d="M12 22V7" /><path d="M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" />
      </svg>
    ),
  },
  {
    href: "/admin/orders",
    label: "Orders",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
      </svg>
    ),
  },
] as const;

// ============================================================
// Layout
// ============================================================

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  // Hydration guard
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Redirect to login if not authenticated (but skip if already on login page)
  useEffect(() => {
    if (mounted && !token && pathname !== "/admin/login") {
      router.replace("/admin/login");
    }
  }, [mounted, token, pathname, router]);

  // If on the login page, render without the sidebar
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  // Show nothing while checking auth
  if (!mounted || !token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-dark">
        <svg className="animate-spin text-gold" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" className="opacity-20" />
          <path d="M12 2a10 10 0 019.95 9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  function handleLogout() {
    logout();
    router.replace("/admin/login");
  }

  return (
    <div className="flex min-h-screen bg-surface-dark">
      {/* ---- Sidebar ---- */}
      <aside className="fixed left-0 top-0 z-30 flex h-full w-56 flex-col border-r border-gold/[0.06] bg-surface">
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 border-b border-gold/[0.06] px-5">
          <svg width="20" height="20" viewBox="0 0 28 28" fill="none" className="text-gold" aria-hidden="true">
            <rect x="10" y="2" width="8" height="3" rx="1" fill="currentColor" opacity="0.6" />
            <rect x="12" y="5" width="4" height="2" fill="currentColor" opacity="0.4" />
            <path d="M8 9C8 7.89543 8.89543 7 10 7H18C19.1046 7 20 7.89543 20 9V24C20 25.6569 18.6569 27 17 27H11C9.34315 27 8 25.6569 8 24V9Z" fill="currentColor" opacity="0.85" />
          </svg>
          <span className="font-serif text-sm font-semibold tracking-[0.1em] uppercase text-gold">
            Admin
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 pt-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm transition-colors
                  ${isActive
                    ? "bg-gold/10 text-gold"
                    : "text-muted hover:bg-gold/5 hover:text-gold-light"}`}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div className="border-t border-gold/[0.06] p-4">
          <p className="text-xs text-muted truncate mb-2">{user?.email}</p>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-xs text-muted/60 transition-colors hover:bg-red-500/5 hover:text-red-400"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Sign Out
          </button>
          <Link href="/" className="mt-2 block text-center text-[10px] text-muted/30 hover:text-gold/40 transition-colors">
            ← Back to Store
          </Link>
        </div>
      </aside>

      {/* ---- Main content ---- */}
      <main className="ml-56 flex-1 p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
