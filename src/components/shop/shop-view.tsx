"use client";

import { AnimatePresence, m } from "motion/react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { productMatches } from "@/lib/search";
import { cn } from "@/lib/utils";
import { SIZES, type Product, type StandardSize } from "@/types";
import { ProductCard } from "@/components/product/product-card";
import { EmptyState } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";

const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
] as const;
type SortId = (typeof SORTS)[number]["id"];

function sortProducts(list: Product[], sort: SortId) {
  const copy = [...list];
  if (sort === "newest")
    copy.sort((a, b) => b.releasedAt.localeCompare(a.releasedAt));
  if (sort === "price-asc") copy.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") copy.sort((a, b) => b.price - a.price);
  return copy;
}

/**
 * Filters live in the URL (?q=&color=&size=&sort=) so they are shareable,
 * survive refresh and work with back/forward.
 */
export function ShopView({ products }: { products: Product[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();

  // Sanitise URL input — only accept known values.
  const q = (params.get("q") ?? "").slice(0, 60);
  const colors = useMemo(
    () => [...new Set(products.map((p) => p.color.name))],
    [products],
  );
  const color = colors.find((c) => c === params.get("color")) ?? null;
  const size = SIZES.find((s) => s === params.get("size")) ?? null;
  const sort: SortId =
    SORTS.find((s) => s.id === params.get("sort"))?.id ?? "featured";

  // Local text for the search box; re-sync when the URL changes elsewhere
  // (e.g. "Clear filters", header search, back button).
  const [text, setText] = useState(q);
  const [syncedQ, setSyncedQ] = useState(q);
  if (q !== syncedQ) {
    setSyncedQ(q);
    if (q !== text.trim()) setText(q);
  }

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    startTransition(() =>
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }),
    );
  };

  const results = useMemo(() => {
    const filtered = products.filter(
      (p) =>
        productMatches(p, q) &&
        (!color || p.color.name === color) &&
        (!size || !p.soldOutSizes.includes(size as StandardSize)),
    );
    return sortProducts(filtered, sort);
  }, [products, q, color, size, sort]);

  const activeCount = [q, color, size].filter(Boolean).length;

  return (
    <div className="container-page py-10 sm:py-14">
      {/* Toolbar */}
      <div className="flex flex-col gap-5 border-b border-line pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex w-full items-center gap-3 border-b border-ink/30 py-2 focus-within:border-ink sm:max-w-xs">
            <Search className="size-4 text-muted" aria-hidden />
            <span className="sr-only">Search products</span>
            <input
              type="search"
              value={text}
              maxLength={60}
              placeholder="Search the collection"
              onChange={(e) => {
                setText(e.target.value);
                update({ q: e.target.value.trim() || null });
              }}
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted/60"
            />
          </label>
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="size-4 text-muted" aria-hidden />
            <label htmlFor="shop-sort" className="sr-only">
              Sort by
            </label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(e) =>
                update({
                  sort: e.target.value === "featured" ? null : e.target.value,
                })
              }
              className="cursor-pointer bg-transparent text-xs font-semibold tracking-[0.14em] uppercase outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <FilterGroup label="Colour">
            {colors.map((c) => {
              const hex = products.find((p) => p.color.name === c)?.color.hex;
              return (
                <Chip
                  key={c}
                  active={color === c}
                  onClick={() => update({ color: color === c ? null : c })}
                >
                  <span
                    aria-hidden
                    className="size-3 rounded-full ring-1 ring-ink/20"
                    style={{ backgroundColor: hex }}
                  />
                  {c}
                </Chip>
              );
            })}
          </FilterGroup>
          <FilterGroup label="In stock in">
            {SIZES.map((s) => (
              <Chip
                key={s}
                active={size === s}
                onClick={() => update({ size: size === s ? null : s })}
              >
                {s}
              </Chip>
            ))}
          </FilterGroup>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={() => update({ q: null, color: null, size: null })}
              className="flex items-center gap-1 text-xs font-semibold underline decoration-gold underline-offset-4"
            >
              <X className="size-3.5" /> Clear filters
            </button>
          )}
        </div>
      </div>

      <p className="mt-6 text-xs text-muted" aria-live="polite">
        {results.length} {results.length === 1 ? "piece" : "pieces"}
      </p>

      {results.length === 0 ? (
        <EmptyState
          title="No matches"
          description="Try removing a filter or searching for something else."
          action={
            <Button
              variant="outline"
              onClick={() => update({ q: null, color: null, size: null })}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {results.map((p, i) => (
              <m.li
                key={p.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.4 }}
              >
                <ProductCard product={p} preload={i < 2} />
              </m.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-2"
    >
      <span className="mr-1 text-[0.65rem] font-bold tracking-[0.18em] text-muted uppercase">
        {label}
      </span>
      {children}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex h-8 items-center gap-2 border px-3 text-xs font-semibold transition-colors",
        active
          ? "border-ink bg-ink text-paper"
          : "border-line hover:border-ink",
      )}
    >
      {children}
    </button>
  );
}

/** Server-rendered fallback (also what crawlers see): the unfiltered grid. */
export function ShopFallback({ products }: { products: Product[] }) {
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="h-[104px] border-b border-line" />
      <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 xl:grid-cols-4">
        {products.map((p, i) => (
          <li key={p.id}>
            <ProductCard product={p} preload={i < 2} />
          </li>
        ))}
      </ul>
    </div>
  );
}
