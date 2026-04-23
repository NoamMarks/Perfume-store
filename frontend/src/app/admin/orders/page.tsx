"use client";

import { useCallback, useEffect, useState } from "react";

import api, { ApiClientError } from "@/lib/apiClient";
import { useAuthStore } from "@/lib/store";
import type { OrderRead, OrderStatus } from "@/types/api";

// ============================================================
// Helpers
// ============================================================

const STATUS_COLORS: Record<OrderStatus, { dot: string; text: string; bg: string }> = {
  pending_payment: { dot: "bg-amber-400", text: "text-amber-400", bg: "bg-amber-400/10" },
  paid: { dot: "bg-emerald-400", text: "text-emerald-400", bg: "bg-emerald-400/10" },
  shipped: { dot: "bg-blue-400", text: "text-blue-400", bg: "bg-blue-400/10" },
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: "Pending",
  paid: "Paid",
  shipped: "Shipped",
};

const ALL_STATUSES: OrderStatus[] = ["pending_payment", "paid", "shipped"];

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ============================================================
// Invoice download button
// ============================================================

function DownloadInvoiceButton({
  orderId,
  token,
}: {
  orderId: number;
  token: string;
}) {
  const [downloading, setDownloading] = useState(false);

  async function handleClick() {
    setDownloading(true);
    try {
      const blob = await api.orders.downloadInvoice(token, orderId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${orderId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      if (err instanceof ApiClientError) {
        alert(`Failed to download invoice: ${err.message}`);
      } else {
        alert("Failed to download invoice.");
      }
    } finally {
      setDownloading(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={downloading}
      title="Download invoice PDF"
      aria-label={`Download invoice for order ${orderId}`}
      className="inline-flex items-center justify-center rounded-sm p-1.5 text-muted/60 transition-colors
        hover:bg-gold/5 hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
    >
      {downloading ? (
        <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" className="opacity-20" />
          <path d="M12 2a10 10 0 019.95 9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      )}
    </button>
  );
}

// ============================================================
// Status dropdown
// ============================================================

function StatusSelect({
  orderId,
  current,
  token,
  onUpdated,
}: {
  orderId: number;
  current: OrderStatus;
  token: string;
  onUpdated: (order: OrderRead) => void;
}) {
  const [updating, setUpdating] = useState(false);

  async function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newStatus = e.target.value as OrderStatus;
    if (newStatus === current) return;

    setUpdating(true);
    try {
      const updated = await api.orders.updateStatus(token, orderId, { status: newStatus });
      onUpdated(updated);
    } catch (err) {
      if (err instanceof ApiClientError) {
        alert(`Failed to update: ${err.message}`);
      }
    } finally {
      setUpdating(false);
    }
  }

  const colors = STATUS_COLORS[current];

  return (
    <div className="relative inline-flex">
      <select
        value={current}
        onChange={handleChange}
        disabled={updating}
        className={`appearance-none rounded-full py-1 pl-6 pr-7 text-[11px] font-medium uppercase tracking-wider
          border border-current/10 outline-none cursor-pointer transition-colors
          disabled:opacity-40 disabled:cursor-not-allowed
          ${colors.text} ${colors.bg}`}
      >
        {ALL_STATUSES.map((s) => (
          <option key={s} value={s} className="bg-surface text-white text-xs">
            {STATUS_LABELS[s]}
          </option>
        ))}
      </select>
      {/* Colored dot */}
      <span className={`pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full ${colors.dot}`} />
      {/* Chevron */}
      <svg className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 opacity-40" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </div>
  );
}

// ============================================================
// Filter buttons
// ============================================================

function FilterBar({
  active,
  onFilter,
  counts,
}: {
  active: OrderStatus | "all";
  onFilter: (status: OrderStatus | "all") => void;
  counts: Record<string, number>;
}) {
  const filters: { key: OrderStatus | "all"; label: string }[] = [
    { key: "all", label: "All" },
    { key: "pending_payment", label: "Pending" },
    { key: "paid", label: "Paid" },
    { key: "shipped", label: "Shipped" },
  ];

  return (
    <div className="flex items-center gap-2">
      {filters.map((f) => (
        <button
          key={f.key}
          onClick={() => onFilter(f.key)}
          className={`rounded-full px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-wider transition-colors
            ${active === f.key
              ? "bg-gold/15 text-gold"
              : "text-muted/60 hover:bg-gold/5 hover:text-muted"
            }`}
        >
          {f.label}
          <span className="ml-1.5 font-normal opacity-60">
            {counts[f.key] ?? 0}
          </span>
        </button>
      ))}
    </div>
  );
}

// ============================================================
// Page
// ============================================================

export default function AdminOrdersPage() {
  const token = useAuthStore((s) => s.token);

  const [orders, setOrders] = useState<OrderRead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  const fetchOrders = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const page = await api.orders.list(token, { limit: 100 });
      setOrders(page.items);
    } catch {
      setError("Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  function handleOrderUpdated(updated: OrderRead) {
    setOrders((prev) =>
      prev.map((o) => (o.id === updated.id ? updated : o)),
    );
  }

  // Compute counts
  const counts: Record<string, number> = { all: orders.length };
  for (const o of orders) {
    counts[o.status] = (counts[o.status] ?? 0) + 1;
  }

  // Apply filter
  const filtered = filter === "all"
    ? orders
    : orders.filter((o) => o.status === filter);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl font-medium">Orders</h1>
          <p className="mt-1 text-sm text-muted">
            {orders.length} total order{orders.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="mb-4">
        <FilterBar active={filter} onFilter={setFilter} counts={counts} />
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 rounded-sm border border-red-500/20 bg-red-500/5 px-4 py-3">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-sm border border-gold/[0.08] bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gold/[0.08] text-left">
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted">Order #</th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted">Date</th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted">Items</th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted text-right">Total</th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted">PayPal ID</th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted">Status</th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted text-center">Invoice</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold/[0.04]">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={7} className="px-4 py-4">
                    <div className="skeleton h-4 w-full" />
                  </td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted">
                  {filter === "all"
                    ? "No orders yet."
                    : `No ${STATUS_LABELS[filter as OrderStatus].toLowerCase()} orders.`}
                </td>
              </tr>
            ) : (
              filtered.map((order) => (
                <tr key={order.id} className="group hover:bg-gold/[0.02] transition-colors">
                  {/* Order ID */}
                  <td className="px-4 py-3 font-mono text-xs text-gold">#{order.id}</td>
                  {/* Date */}
                  <td className="px-4 py-3 text-xs text-muted">{formatDate(order.created_at)}</td>
                  {/* Item count */}
                  <td className="px-4 py-3 text-xs text-muted">
                    {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                    <span className="ml-1 opacity-40">
                      ({order.items.reduce((s, i) => s + i.quantity, 0)} units)
                    </span>
                  </td>
                  {/* Total */}
                  <td className="px-4 py-3 text-right font-light tracking-wide text-gold">
                    ${order.total_amount.toFixed(2)}
                  </td>
                  {/* PayPal Transaction ID */}
                  <td className="px-4 py-3 font-mono text-[10px] text-muted/50 max-w-[120px] truncate">
                    {order.paypal_transaction_id ?? "—"}
                  </td>
                  {/* Status */}
                  <td className="px-4 py-3">
                    {token && (
                      <StatusSelect
                        orderId={order.id}
                        current={order.status}
                        token={token}
                        onUpdated={handleOrderUpdated}
                      />
                    )}
                  </td>
                  {/* Invoice */}
                  <td className="px-4 py-3 text-center">
                    {token && (
                      <DownloadInvoiceButton
                        orderId={order.id}
                        token={token}
                      />
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Summary strip */}
      {!loading && orders.length > 0 && (
        <div className="mt-4 flex items-center justify-end gap-6 text-xs text-muted/40">
          <span>
            Revenue:{" "}
            <span className="text-gold font-light">
              ${orders
                .filter((o) => o.status !== "pending_payment")
                .reduce((s, o) => s + o.total_amount, 0)
                .toFixed(2)}
            </span>
          </span>
          <span>
            Pending:{" "}
            <span className="text-amber-400/60">
              ${orders
                .filter((o) => o.status === "pending_payment")
                .reduce((s, o) => s + o.total_amount, 0)
                .toFixed(2)}
            </span>
          </span>
        </div>
      )}
    </div>
  );
}
