"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { z } from "zod";
import { findProductById } from "@/services/catalog";

interface FavoritesState {
  ids: string[];
  toggle: (productId: string) => boolean;
  remove: (productId: string) => void;
}

const persistedSchema = z.object({ ids: z.array(z.string().max(64)).max(200) });

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      ids: [],
      /** Returns true if the product is now a favourite. */
      toggle: (productId) => {
        const isFav = get().ids.includes(productId);
        set({
          ids: isFav
            ? get().ids.filter((id) => id !== productId)
            : [productId, ...get().ids],
        });
        return !isFav;
      },
      remove: (productId) =>
        set({ ids: get().ids.filter((id) => id !== productId) }),
    }),
    {
      name: "chabees-favorites",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ ids: s.ids }),
      merge: (persisted, current) => {
        const parsed = persistedSchema.safeParse(persisted);
        const ids = parsed.success
          ? [...new Set(parsed.data.ids)].filter((id) => findProductById(id))
          : [];
        return { ...current, ids };
      },
    },
  ),
);
