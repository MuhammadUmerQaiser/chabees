import Link from "next/link";
import type { Product } from "@/types";
import { Badge, badgeLabels } from "@/components/ui/badge";
import { Price } from "@/components/ui/price";
import { cn } from "@/lib/utils";
import { ProductImage } from "./product-image";
import { FavoriteButton } from "./favorite-button";
import { QuickAdd } from "./quick-add";

export const PRODUCT_CARD_SIZES =
  "(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw";

export function ProductCard({
  product,
  preload,
  className,
}: {
  product: Product;
  /** Set for the first row of cards above the fold. */
  preload?: boolean;
  className?: string;
}) {
  const [cover, hover] = product.images;
  const href = `/products/${product.slug}`;
  const discount = product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : 0;

  return (
    <article className={cn("group relative", className)}>
      <div className="relative aspect-[4/5] overflow-hidden bg-bone">
        {/* Image link is a duplicate of the title link → hidden from AT/tab order */}
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden
          className="absolute inset-0"
        >
          <ProductImage
            image={cover}
            sizes={PRODUCT_CARD_SIZES}
            preload={preload}
            imgClassName="transition-transform duration-[1.2s] ease-(--ease-luxe) group-hover:scale-[1.04]"
          />
          {hover && (
            <ProductImage
              image={hover}
              sizes={PRODUCT_CARD_SIZES}
              className="opacity-0 transition-opacity duration-500 group-hover:opacity-100 max-lg:hidden"
            />
          )}
        </Link>

        <div className="pointer-events-none absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {discount > 0 && <Badge tone="gold">−{discount}%</Badge>}
          {product.badges.slice(0, 1).map((b) => (
            <Badge key={b} tone="light">
              {badgeLabels[b]}
            </Badge>
          ))}
        </div>

        <FavoriteButton
          productId={product.id}
          productName={product.name}
          className="absolute top-3 right-3"
        />
        <QuickAdd product={product} />
      </div>

      <div className="flex flex-col gap-1 pt-4">
        <h3 className="text-[0.78rem] font-semibold tracking-[0.12em] uppercase">
          <Link
            href={href}
            className="after:absolute after:inset-x-0 after:bottom-0 after:h-20 hover:text-gold-dark"
          >
            {product.name}
          </Link>
        </h3>
        <p className="flex items-center gap-2 text-xs text-muted">
          <span
            aria-hidden
            className="size-2.5 rounded-full ring-1 ring-ink/15"
            style={{ backgroundColor: product.color.hex }}
          />
          {product.color.name}
        </p>
        <Price
          amount={product.price}
          compareAt={product.compareAtPrice}
          size="sm"
          className="mt-1"
        />
      </div>
    </article>
  );
}
