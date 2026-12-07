"use client";

import { useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";
import { SIZES, type Product } from "@/types";
import { cn } from "@/lib/utils";

/** Hover panel on product cards (desktop): one tap to add a standard size. */
export function QuickAdd({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);

  return (
    <div className="absolute inset-x-3 bottom-3 hidden translate-y-2 bg-paper/95 p-3 opacity-0 backdrop-blur transition-all duration-300 ease-(--ease-luxe) group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100 lg:block">
      <p className="mb-2 text-center text-[0.6rem] font-bold tracking-[0.2em] text-muted uppercase">
        Quick add
      </p>
      <div className="grid grid-cols-6 gap-1">
        {SIZES.map((size) => {
          const soldOut = product.soldOutSizes.includes(size);
          return (
            <button
              key={size}
              type="button"
              disabled={soldOut}
              onClick={() => {
                addItem(product.id, { kind: "standard", size });
                openCart();
              }}
              aria-label={`Add ${product.name} size ${size} to bag${soldOut ? " (sold out)" : ""}`}
              className={cn(
                "h-8 text-[0.7rem] font-semibold transition-colors",
                soldOut
                  ? "cursor-not-allowed text-muted/50 line-through"
                  : "hover:bg-ink hover:text-paper",
              )}
            >
              {size}
            </button>
          );
        })}
      </div>
    </div>
  );
}
