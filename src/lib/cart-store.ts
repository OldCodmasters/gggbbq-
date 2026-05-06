"use client";

import * as React from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { CartItem } from "./types";

type CartState = {
  items: CartItem[];
  customerName: string;
  customerPhone: string;
  tipPercent: number;

  add: (item: Omit<CartItem, "lineId">) => void;
  remove: (lineId: string) => void;
  setQty: (lineId: string, qty: number) => void;
  clear: () => void;
  setCustomer: (name: string, phone: string) => void;
  setTipPercent: (p: number) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      customerName: "",
      customerPhone: "",
      tipPercent: 0.15,

      add: (item) =>
        set((s) => ({ items: [...s.items, { ...item, lineId: nanoid(8) }] })),
      remove: (lineId) =>
        set((s) => ({ items: s.items.filter((i) => i.lineId !== lineId) })),
      setQty: (lineId, qty) =>
        set((s) => ({
          items: s.items
            .map((i) => (i.lineId === lineId ? { ...i, quantity: Math.max(0, qty) } : i))
            .filter((i) => i.quantity > 0),
        })),
      clear: () => set({ items: [] }),
      setCustomer: (customerName, customerPhone) => set({ customerName, customerPhone }),
      setTipPercent: (tipPercent) => set({ tipPercent }),
    }),
    {
      name: "gggbbq-cart-v1",
      storage: createJSONStorage(() => localStorage),
      // Skip auto-rehydrate so SSR HTML matches first client render exactly.
      // We trigger rehydrate explicitly after mount via useCartHydrated().
      skipHydration: true,
    },
  ),
);

// Returns true once the persisted cart has been read from localStorage.
// Use this to avoid hydration mismatches in cart-dependent UI.
export function useCartHydrated(): boolean {
  const [hydrated, setHydrated] = React.useState(false);
  React.useEffect(() => {
    useCart.persist.rehydrate();
    setHydrated(true);
  }, []);
  return hydrated;
}
