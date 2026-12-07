"use client";

import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";
import { calculateTotals } from "@/lib/pricing";
import { findProductById } from "@/services/catalog";
import { useCartStore } from "@/store/cart";
import type { ResolvedCartLine } from "@/types";

/**
 * Cart lines joined with live product data + computed totals.
 * Prices always come from the catalogue, never from storage.
 */
export function useCart() {
  const { lines, addItem, setQuantity, removeItem, clear } = useCartStore(
    useShallow((s) => ({
      lines: s.lines,
      addItem: s.addItem,
      setQuantity: s.setQuantity,
      removeItem: s.removeItem,
      clear: s.clear,
    })),
  );

  const resolved = useMemo<ResolvedCartLine[]>(
    () =>
      lines.flatMap((line) => {
        const product = findProductById(line.productId);
        if (!product) return [];
        return [
          {
            ...line,
            product,
            unitPrice: product.price,
            lineTotal: product.price * line.quantity,
          },
        ];
      }),
    [lines],
  );

  const totals = useMemo(
    () =>
      calculateTotals(
        resolved.map((l) => ({
          unitPrice: l.unitPrice,
          quantity: l.quantity,
          isCustom: l.selection.kind === "custom",
        })),
      ),
    [resolved],
  );

  return { lines: resolved, totals, addItem, setQuantity, removeItem, clear };
}

/** Lightweight selector for the header badge. */
export function useCartCount(): number {
  return useCartStore((s) => s.lines.reduce((n, l) => n + l.quantity, 0));
}
