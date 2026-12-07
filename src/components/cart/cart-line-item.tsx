"use client";

import Link from "next/link";
import { X } from "lucide-react";
import type { ResolvedCartLine } from "@/types";
import { siteConfig } from "@/config/site";
import { describeMeasurements, describeSelection } from "@/lib/sizing";
import { formatPrice, cn } from "@/lib/utils";
import { MAX_QTY_PER_LINE } from "@/store/cart";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { ProductImage } from "@/components/product/product-image";

export function CartLineItem({
  line,
  onQuantityChange,
  onRemove,
  onNavigate,
  size = "sm",
}: {
  line: ResolvedCartLine;
  onQuantityChange: (qty: number) => void;
  onRemove: () => void;
  onNavigate?: () => void;
  size?: "sm" | "lg";
}) {
  const { product, selection } = line;
  const href = `/products/${product.slug}`;
  const customFee =
    selection.kind === "custom"
      ? siteConfig.customSizing.fee * line.quantity
      : 0;

  return (
    <li className="flex gap-4 py-5">
      <Link
        href={href}
        onNavigate={onNavigate}
        tabIndex={-1}
        aria-hidden
        className={cn(
          "relative shrink-0 overflow-hidden",
          size === "sm" ? "h-28 w-22" : "h-36 w-28 sm:h-44 sm:w-36",
        )}
      >
        <ProductImage
          image={product.images[0]}
          sizes={size === "sm" ? "96px" : "144px"}
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={href}
              onNavigate={onNavigate}
              className="block text-[0.78rem] font-semibold tracking-[0.12em] uppercase hover:text-gold-dark"
            >
              {product.name}
            </Link>
            <p className="mt-1 text-xs text-muted">
              {product.color.name} · {describeSelection(selection)}
            </p>
            {selection.kind === "custom" && (
              <p className="mt-1 text-[0.7rem] leading-relaxed text-gold-dark">
                {describeMeasurements(selection.measurements)}
                {selection.measurements.note && (
                  <span className="block text-muted">
                    “{selection.measurements.note}”
                  </span>
                )}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${product.name} from bag`}
            className="-mt-1 -mr-1 flex size-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-bone hover:text-ink"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <QuantityStepper
            value={line.quantity}
            onChange={onQuantityChange}
            max={MAX_QTY_PER_LINE}
            size="sm"
            label={`Quantity for ${product.name}`}
          />
          <div className="text-right">
            <p className="text-sm font-semibold tabular-nums">
              {formatPrice(line.lineTotal)}
            </p>
            {customFee > 0 && (
              <p className="text-[0.7rem] text-muted">
                + {formatPrice(customFee)} tailoring
              </p>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}
