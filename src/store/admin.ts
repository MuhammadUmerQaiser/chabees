"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import {
  persistedAdminSchema,
  storedProductSchema,
} from "@/lib/admin/schemas";

import { getCatalogSnapshot } from "@/services/catalog";
import { useUIStore } from "@/store/ui";
import {
  ATTRIBUTE_KINDS,
  SIZES,
  type AdminProduct,
  type AttributeKind,
  type Category,
  type StandardSize,
} from "@/types";

/**
 * Admin panel data (STATIC MODE).
 *
 * Until a backend exists, everything the admin manages lives in this
 * browser's localStorage, seeded from the static catalogue. The live
 * storefront still reads src/data/products.ts — use "Export JSON" on the
 * products page to hand changes over. When the backend arrives, replace
 * these actions with API calls (the shapes in src/types stay the same).
 */

const DEFAULT_CATEGORY: Category = {
  id: "cat-t-shirts",
  name: "T-Shirts",
  slug: "t-shirts",
  description: "Hand-embroidered oversized tees.",
};

const DEFAULT_STOCK = 12;

function seedProducts(): AdminProduct[] {
  return getCatalogSnapshot().map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    tagline: p.tagline,
    description: p.description,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    categoryId: DEFAULT_CATEGORY.id,
    color: { ...p.color },
    fit: p.fit,
    fabric: p.fabric,
    embroidery: p.embroidery,
    gsm: p.gsm,
    images: [...p.images, ...p.details],
    stock: Object.fromEntries(
      SIZES.map((s) => [s, p.soldOutSizes.includes(s) ? 0 : DEFAULT_STOCK]),
    ) as Record<StandardSize, number>,
    allowCustomSize: p.allowCustomSize,
    badges: [...p.badges],
    status: "active",
    createdAt: p.releasedAt,
    updatedAt: p.releasedAt,
  }));
}

function seedAttributes(products: AdminProduct[]) {
  const unique = (values: string[]) =>
    [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
  return {
    embroidery: unique([
      ...products.map((p) => p.embroidery),
      "Hand tilla",
      "Zardozi",
      "Resham thread",
    ]),
    fabric: unique([...products.map((p) => p.fabric), "Cotton jersey"]),
    fit: unique([...products.map((p) => p.fit), "Regular", "Boxy"]),
  } satisfies Record<AttributeKind, string[]>;
}

function initialData() {
  const products = seedProducts();
  return {
    products,
    categories: [DEFAULT_CATEGORY],
    attributes: seedAttributes(products),
    lowStockThreshold: 3,
  };
}

type AdminData = ReturnType<typeof initialData>;

export type ProductInput = Omit<AdminProduct, "id" | "createdAt" | "updatedAt">;

interface AdminState extends AdminData {
  saveProduct: (input: ProductInput, id?: string) => AdminProduct;
  deleteProduct: (id: string) => void;
  setStock: (id: string, size: StandardSize, qty: number) => void;
  addCategory: (input: Omit<Category, "id">) => Category;
  updateCategory: (id: string, input: Omit<Category, "id">) => void;
  deleteCategory: (id: string) => boolean;
  addAttribute: (kind: AttributeKind, value: string) => void;
  removeAttribute: (kind: AttributeKind, value: string) => void;
  setLowStockThreshold: (n: number) => void;
  resetAll: () => void;
}

const newId = (prefix: string) =>
  `${prefix}-${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`;

/** localStorage wrapper that reports "storage full" instead of throwing. */
const safeLocalStorage: StateStorage = {
  getItem: (name) => localStorage.getItem(name),
  removeItem: (name) => localStorage.removeItem(name),
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch {
      useUIStore
        .getState()
        .toast(
          "Browser storage is full — remove some uploaded photos and try again.",
          { tone: "error" },
        );
    }
  },
};

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      ...initialData(),

      saveProduct: (input, id) => {
        const now = new Date().toISOString();
        const existing = id ? get().products.find((p) => p.id === id) : undefined;
        const product: AdminProduct = {
          ...input,
          id: existing?.id ?? newId("chb"),
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
        };
        set((s) => ({
          products: existing
            ? s.products.map((p) => (p.id === product.id ? product : p))
            : [product, ...s.products],
        }));
        // Remember any new dropdown values so they can be reused.
        get().addAttribute("embroidery", product.embroidery);
        get().addAttribute("fabric", product.fabric);
        get().addAttribute("fit", product.fit);
        return product;
      },

      deleteProduct: (id) =>
        set((s) => ({ products: s.products.filter((p) => p.id !== id) })),

      setStock: (id, size, qty) =>
        set((s) => ({
          products: s.products.map((p) =>
            p.id === id
              ? {
                  ...p,
                  stock: { ...p.stock, [size]: Math.max(0, Math.min(9999, Math.trunc(qty) || 0)) },
                  updatedAt: new Date().toISOString(),
                }
              : p,
          ),
        })),

      addCategory: (input) => {
        const category = { ...input, id: newId("cat") };
        set((s) => ({ categories: [...s.categories, category] }));
        return category;
      },

      updateCategory: (id, input) =>
        set((s) => ({
          categories: s.categories.map((c) =>
            c.id === id ? { ...input, id } : c,
          ),
        })),

      deleteCategory: (id) => {
        if (get().products.some((p) => p.categoryId === id)) return false;
        set((s) => ({ categories: s.categories.filter((c) => c.id !== id) }));
        return true;
      },

      addAttribute: (kind, value) => {
        const v = value.trim();
        if (!v) return;
        set((s) => {
          const list = s.attributes[kind];
          if (list.some((x) => x.toLowerCase() === v.toLowerCase())) return s;
          return {
            attributes: {
              ...s.attributes,
              [kind]: [...list, v].sort((a, b) => a.localeCompare(b)),
            },
          };
        });
      },

      removeAttribute: (kind, value) =>
        set((s) => ({
          attributes: {
            ...s.attributes,
            [kind]: s.attributes[kind].filter((x) => x !== value),
          },
        })),

      setLowStockThreshold: (n) =>
        set({ lowStockThreshold: Math.max(0, Math.min(999, Math.trunc(n) || 0)) }),

      resetAll: () => set(initialData()),
    }),
    {
      name: "chabees-admin",
      version: 1,
      storage: createJSONStorage(() => safeLocalStorage),
      skipHydration: true,
      partialize: (s) => ({
        products: s.products,
        categories: s.categories,
        attributes: s.attributes,
        lowStockThreshold: s.lowStockThreshold,
      }),
      // Never trust localStorage: validate everything, drop bad entries.
      merge: (persisted, current) => {
        const parsed = persistedAdminSchema.safeParse(persisted);
        if (!parsed.success) return current;
        const products = parsed.data.products.flatMap((raw) => {
          const r = storedProductSchema.safeParse(raw);
          return r.success ? [r.data as AdminProduct] : [];
        });
        const categories = parsed.data.categories.length
          ? parsed.data.categories
          : [DEFAULT_CATEGORY];
        return {
          ...current,
          products,
          categories,
          attributes: Object.fromEntries(
            ATTRIBUTE_KINDS.map((k) => [k, parsed.data.attributes[k]]),
          ) as AdminData["attributes"],
          lowStockThreshold: parsed.data.lowStockThreshold,
        };
      },
    },
  ),
);

/** Convenience: product → total units across sizes. */
export const totalStock = (p: AdminProduct) =>
  SIZES.reduce((n, s) => n + p.stock[s], 0);

