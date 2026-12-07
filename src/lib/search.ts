import type { Product } from "@/types";

/** Every word of the query must appear somewhere in the product's text. */
export function productMatches(product: Product, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack =
    `${product.name} ${product.tagline} ${product.color.name} ${product.description}`.toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}
