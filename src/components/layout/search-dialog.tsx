"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { products } from "@/data/products";
import { productMatches } from "@/lib/search";
import { Modal } from "@/components/ui/dialog";
import { Price } from "@/components/ui/price";
import { ProductImage } from "@/components/product/product-image";

export function SearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  const results = useMemo(
    () =>
      deferred.trim()
        ? products.filter((p) => productMatches(p, deferred))
        : products.slice(0, 4),
    [deferred],
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Search"
      hideTitle
      size="lg"
      className="sm:mt-24 sm:mb-auto"
    >
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          onClose();
          router.push(
            `/shop?q=${encodeURIComponent(query.trim().slice(0, 60))}`,
          );
        }}
        className="flex items-center gap-3 border-b border-ink pb-3"
      >
        <Search className="size-5 text-muted" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          value={query}
          maxLength={60}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tees, colours, motifs…"
          aria-label="Search products"
          className="w-full bg-transparent font-display text-2xl outline-none placeholder:text-muted/50"
        />
      </form>

      <p className="eyebrow mt-6 mb-4 text-muted">
        {query.trim() ? `${results.length} results` : "Popular right now"}
      </p>
      {results.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">
          Nothing found for “{query}”. Try “green”, “bird” or “lotus”.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {results.map((p) => (
            <li key={p.id}>
              <Link
                href={`/products/${p.slug}`}
                onNavigate={onClose}
                className="group block"
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <ProductImage
                    image={p.images[0]}
                    sizes="(min-width: 640px) 180px, 45vw"
                    imgClassName="transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="mt-2 text-xs font-semibold tracking-wider uppercase">
                  {p.name}
                </p>
                <Price
                  amount={p.price}
                  compareAt={p.compareAtPrice}
                  size="sm"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
