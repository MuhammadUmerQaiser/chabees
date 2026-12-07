"use client";

import { useEffect } from "react";
import { persistedStores } from "@/hooks/use-hydrated";

/**
 * Loads persisted stores from localStorage AFTER hydration (stores use
 * skipHydration) so server HTML and the first client render match.
 * Also keeps cart/favourites in sync across open tabs.
 */
export function StoreHydration() {
  useEffect(() => {
    persistedStores.forEach((store) => store.persist.rehydrate());

    const onStorage = (e: StorageEvent) => {
      const store = persistedStores.find(
        (s) => s.persist.getOptions().name === e.key,
      );
      store?.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return null;
}
