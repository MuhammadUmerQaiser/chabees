"use client";

import { Heart } from "lucide-react";
import { useMemo } from "react";
import { useHydrated } from "@/hooks/use-hydrated";
import { findProductById } from "@/services/catalog";
import { useFavoritesStore } from "@/store/favorites";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { ProductCard } from "./product-card";

export function FavoritesGrid() {
  const hydrated = useHydrated();
  const ids = useFavoritesStore((s) => s.ids);
  const products = useMemo(
    () => ids.flatMap((id) => findProductById(id) ?? []),
    [ids],
  );

  if (!hydrated) {
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="aspect-[4/5]" />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon={<Heart className="size-6" strokeWidth={1.5} />}
        title="No favourites yet"
        description="Tap the heart on any piece to save it here for later."
        action={<ButtonLink href="/shop">Explore the collection</ButtonLink>}
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
