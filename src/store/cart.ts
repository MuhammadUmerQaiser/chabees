"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { z } from "zod";
import { findProductById } from "@/services/catalog";
import { selectionKey } from "@/lib/sizing";
import { cartLineSchema } from "@/lib/validation";
import type { CartLine, SizeSelection } from "@/types";

export const MAX_QTY_PER_LINE = 10;

interface CartState {
  lines: CartLine[];
  addItem: (
    productId: string,
    selection: SizeSelection,
    quantity?: number,
  ) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clear: () => void;
}

const persistedSchema = z.object({ lines: z.array(z.unknown()).max(50) });

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      addItem: (productId, selection, quantity = 1) =>
        set((state) => {
          const key = selectionKey(productId, selection);
          const existing = state.lines.find((l) => l.key === key);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.key === key
                  ? {
                      ...l,
                      quantity: Math.min(
                        l.quantity + quantity,
                        MAX_QTY_PER_LINE,
                      ),
                    }
                  : l,
              ),
            };
          }
          return {
            lines: [
              ...state.lines,
              {
                key,
                productId,
                selection,
                quantity: Math.min(quantity, MAX_QTY_PER_LINE),
              },
            ],
          };
        }),
      setQuantity: (key, quantity) =>
        set((state) => ({
          lines: state.lines.map((l) =>
            l.key === key
              ? {
                  ...l,
                  quantity: Math.min(Math.max(quantity, 1), MAX_QTY_PER_LINE),
                }
              : l,
          ),
        })),
      removeItem: (key) =>
        set((state) => ({ lines: state.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "chabees-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true, // hydrated by <StoreHydration/> after mount → no SSR mismatch
      partialize: (s) => ({ lines: s.lines }),
      // Never trust localStorage: validate each line on its own, dropping
      // invalid lines and unknown products (one bad line doesn't wipe the bag).
      // Keys are recomputed so a tampered key can't split or merge lines.
      merge: (persisted, current) => {
        const parsed = persistedSchema.safeParse(persisted);
        const lines = parsed.success
          ? parsed.data.lines.flatMap((raw) => {
              const r = cartLineSchema.safeParse(raw);
              if (!r.success || !findProductById(r.data.productId)) return [];
              return [
                {
                  ...r.data,
                  key: selectionKey(r.data.productId, r.data.selection),
                },
              ];
            })
          : [];
        return { ...current, lines };
      },
    },
  ),
);
