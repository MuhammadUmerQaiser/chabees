"use client";

import { useCallback } from "react";
import { useFavoritesStore } from "@/store/favorites";
import { useUIStore } from "@/store/ui";

export function useFavorite(productId: string, productName?: string) {
  const isFavorite = useFavoritesStore((s) => s.ids.includes(productId));
  const toggleStore = useFavoritesStore((s) => s.toggle);
  const toast = useUIStore((s) => s.toast);

  const toggle = useCallback(() => {
    const added = toggleStore(productId);
    if (productName) {
      toast(
        added
          ? `${productName} saved to favourites`
          : `Removed from favourites`,
        {
          action: added ? { label: "View", href: "/favorites" } : undefined,
        },
      );
    }
  }, [productId, productName, toggleStore, toast]);

  return { isFavorite, toggle };
}

export function useFavoritesCount(): number {
  return useFavoritesStore((s) => s.ids.length);
}
