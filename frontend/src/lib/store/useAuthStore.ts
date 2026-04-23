import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { UserRead } from "@/types/api";

// ============================================================
// Types
// ============================================================

interface AuthState {
  token: string | null;
  user: UserRead | null;

  /** Store credentials after a successful login. */
  setAuth: (token: string, user: UserRead) => void;

  /** Clear credentials and redirect to login. */
  logout: () => void;
}

// ============================================================
// Store
// ============================================================

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,

      setAuth: (token, user) => set({ token, user }),

      logout: () => set({ token: null, user: null }),
    }),
    {
      name: "perfume-store-admin-auth",
    },
  ),
);
