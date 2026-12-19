"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { addLine, type CartLine, removeLine } from "./cart-logic";

type CartState = {
  lines: CartLine[];
  add: (productId: number, quantity: number, stock: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
};

/**
 * The cart is untrusted client state: only ids and quantities are kept, and the server
 * re-reads prices and stock at checkout. Hydration is manual to avoid SSR mismatches.
 */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (productId, quantity, stock) =>
        set((state) => ({ lines: addLine(state.lines, productId, quantity, stock) })),
      remove: (productId) => set((state) => ({ lines: removeLine(state.lines, productId) })),
      clear: () => set({ lines: [] }),
    }),
    { name: "smart-shop-cart", skipHydration: true },
  ),
);
