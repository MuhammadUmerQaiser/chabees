"use client";

import { useSyncExternalStore } from "react";
import { useCartStore } from "@/store/cart";
import { useFavoritesStore } from "@/store/favorites";
import { useOrdersStore } from "@/store/orders";

export const persistedStores = [
  useCartStore,
  useFavoritesStore,
  useOrdersStore,
] as const;

function subscribe(onChange: () => void) {
  const unsubs = persistedStores.map((s) =>
    s.persist.onFinishHydration(onChange),
  );
  return () => unsubs.forEach((u) => u());
}

const getSnapshot = () => persistedStores.every((s) => s.persist.hasHydrated());
const getServerSnapshot = () => false;

/**
 * True once cart/favourites/orders have been loaded from localStorage.
 * Before that (server render + first client render) stores are empty, so
 * use this to show skeletons instead of a misleading "empty" state.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
