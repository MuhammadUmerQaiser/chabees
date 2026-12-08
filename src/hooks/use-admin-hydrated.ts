"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useAdminStore } from "@/store/admin";
import { useHydrated } from "@/hooks/use-hydrated";

const subscribe = (cb: () => void) => useAdminStore.persist.onFinishHydration(cb);
const getSnapshot = () => useAdminStore.persist.hasHydrated();
const getServerSnapshot = () => false;

/**
 * Loads the admin store from localStorage once (it's kept out of the
 * storefront's StoreHydration so shoppers never download admin data).
 * Call once in the admin shell.
 */
export function useAdminStoreLoader() {
  useEffect(() => {
    if (!useAdminStore.persist.hasHydrated()) useAdminStore.persist.rehydrate();
    const onStorage = (e: StorageEvent) => {
      if (e.key === useAdminStore.persist.getOptions().name) {
        useAdminStore.persist.rehydrate();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
}

/** True once admin data AND orders/cart stores are loaded. */
export function useAdminHydrated(): boolean {
  const admin = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const store = useHydrated();
  return admin && store;
}
