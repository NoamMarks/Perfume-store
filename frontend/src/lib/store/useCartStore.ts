import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { CartItemIn, ProductRead } from "@/types/api";

// ============================================================
// Types
// ============================================================

/** A cart line item: the full product snapshot + chosen quantity. */
export interface CartItem {
  product: ProductRead;
  quantity: number;
}

interface CartState {
  items: CartItem[];

  // ---------- Drawer UI state (NOT persisted) ----------

  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;

  // ---------- Actions ----------

  /** Add a product to the cart. If the product is already present, increments
   *  the quantity by `qty` (default 1). Caps at `product.stock_quantity`. */
  addItem: (product: ProductRead, qty?: number) => void;

  /** Remove an item entirely from the cart by product ID. */
  removeItem: (productId: number) => void;

  /** Set the exact quantity for a product. If `qty <= 0`, the item is removed.
   *  Capped at `product.stock_quantity` for UI honesty. */
  updateQuantity: (productId: number, qty: number) => void;

  /** Empty the entire cart (e.g. after successful checkout). */
  clearCart: () => void;

  // ---------- Derived / helpers ----------

  /** Client-side subtotal, purely for display purposes.
   *  The server recalculates from DB prices during checkout. */
  subtotal: () => number;

  /** Total distinct line items. */
  itemCount: () => number;

  /** Total unit count across all line items. */
  totalUnits: () => number;

  /** Convert the cart into the DTO shape the checkout endpoint expects. */
  toCartItemsIn: () => CartItemIn[];
}

// ============================================================
// Store implementation
// ============================================================

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      // ---- Drawer state (transient, not persisted) ----

      isDrawerOpen: false,
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      toggleDrawer: () => set((s) => ({ isDrawerOpen: !s.isDrawerOpen })),

      // ---- Mutations ----

      addItem: (product, qty = 1) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.product.id === product.id,
          );

          if (existing) {
            // Increment, capped at available stock.
            const newQty = Math.min(
              existing.quantity + qty,
              product.stock_quantity,
            );
            return {
              items: state.items.map((i) =>
                i.product.id === product.id ? { ...i, quantity: newQty } : i,
              ),
            };
          }

          // New item.
          return {
            items: [
              ...state.items,
              {
                product,
                quantity: Math.min(qty, product.stock_quantity),
              },
            ],
          };
        }),

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((i) => i.product.id !== productId),
        })),

      updateQuantity: (productId, qty) =>
        set((state) => {
          if (qty <= 0) {
            return {
              items: state.items.filter((i) => i.product.id !== productId),
            };
          }
          return {
            items: state.items.map((i) =>
              i.product.id === productId
                ? {
                    ...i,
                    quantity: Math.min(qty, i.product.stock_quantity),
                  }
                : i,
            ),
          };
        }),

      clearCart: () => set({ items: [] }),

      // ---- Derived ----

      subtotal: () =>
        get().items.reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0,
        ),

      itemCount: () => get().items.length,

      totalUnits: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),

      toCartItemsIn: () =>
        get().items.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
    }),
    {
      name: "perfume-store-cart", // localStorage key
      // Only persist the items array — drawer state stays transient.
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
