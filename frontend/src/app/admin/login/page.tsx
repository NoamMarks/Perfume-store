"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import api, { ApiClientError } from "@/lib/apiClient";
import { useAuthStore } from "@/lib/store";

// ============================================================
// Component
// ============================================================

export default function AdminLoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const tokenRes = await api.auth.login(email, password);
      const user = await api.auth.me(tokenRes.access_token);

      if (!user.is_admin) {
        setError("This account does not have admin privileges.");
        setLoading(false);
        return;
      }

      setAuth(tokenRes.access_token, user);
      router.push("/admin/products");
    } catch (err) {
      setLoading(false);
      if (err instanceof ApiClientError) {
        setError(
          err.status === 401
            ? "Invalid email or password."
            : err.message,
        );
      } else {
        setError("Could not connect to the server. Please try again.");
      }
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-dark px-5">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-10 text-center">
          <Link href="/" className="inline-flex items-center gap-2 text-gold">
            <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect x="10" y="2" width="8" height="3" rx="1" fill="currentColor" opacity="0.6" />
              <rect x="12" y="5" width="4" height="2" fill="currentColor" opacity="0.4" />
              <path d="M8 9C8 7.89543 8.89543 7 10 7H18C19.1046 7 20 7.89543 20 9V24C20 25.6569 18.6569 27 17 27H11C9.34315 27 8 25.6569 8 24V9Z" fill="currentColor" opacity="0.85" />
            </svg>
            <span className="font-serif text-lg font-semibold tracking-[0.15em] uppercase">
              Deluxe Sense
            </span>
          </Link>
          <p className="mt-3 text-xs uppercase tracking-[0.3em] text-muted">
            Admin Portal
          </p>
        </div>

        {/* Card */}
        <div className="rounded-sm border border-gold/[0.08] bg-surface p-6 sm:p-8">
          <h1 className="font-serif text-2xl font-medium mb-1">Sign In</h1>
          <p className="text-sm text-muted mb-6">
            Access the admin dashboard to manage your store.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="admin-email" className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="admin@deluxesense.com"
                className="w-full rounded-sm border border-gold/15 bg-surface-dark px-4 py-2.5
                           text-sm text-white/90 placeholder:text-muted/40
                           outline-none transition-colors
                           focus:border-gold/40 focus:ring-1 focus:ring-gold/20"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full rounded-sm border border-gold/15 bg-surface-dark px-4 py-2.5
                           text-sm text-white/90 placeholder:text-muted/40
                           outline-none transition-colors
                           focus:border-gold/40 focus:ring-1 focus:ring-gold/20"
              />
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-sm border border-red-500/20 bg-red-500/5 px-4 py-2.5">
                <p className="text-xs text-red-400">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-gold w-full py-3 text-xs mt-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" className="opacity-20" />
                    <path d="M12 2a10 10 0 019.95 9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                  Authenticating…
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-muted/40">
          <Link href="/" className="transition-colors hover:text-gold/60">
            ← Back to Store
          </Link>
        </p>
      </div>
    </div>
  );
}
