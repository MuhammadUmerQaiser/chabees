import { products } from "@/data/products";
import type { Product } from "@/types";

/**
 * Catalogue service — the ONLY place pages read product data from.
 *
 * Today it reads the static array. When a backend exists, replace these
 * bodies with fetch() calls (keep the signatures) and nothing else in the
 * app needs to change.
 */

export async function getProducts(): Promise<Product[]> {
  return products;
}

export async function getProductBySlug(
  slug: string,
): Promise<Product | undefined> {
  return products.find((p) => p.slug === slug);
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  return products
    .filter((p) => p.badges.includes("bestseller") || p.badges.includes("new"))
    .slice(0, limit);
}

export async function getRelatedProducts(
  product: Product,
  limit = 4,
): Promise<Product[]> {
  return products.filter((p) => p.id !== product.id).slice(0, limit);
}

/**
 * Synchronous lookup used client-side to re-price cart lines from the
 * catalogue (never trust prices from localStorage).
 */
export function findProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}
