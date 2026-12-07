import { Truck } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { Totals } from "@/lib/pricing";
import { cn, formatPrice } from "@/lib/utils";

/** Totals table — shared by drawer, cart page, checkout and confirmation. */
export function TotalsList({
  totals,
  className,
}: {
  totals: Pick<Totals, "subtotal" | "customSizingFee" | "shipping" | "total">;
  className?: string;
}) {
  return (
    <dl className={cn("flex flex-col gap-2.5 text-sm", className)}>
      <div className="flex justify-between">
        <dt className="text-muted">Subtotal</dt>
        <dd className="tabular-nums">{formatPrice(totals.subtotal)}</dd>
      </div>
      {totals.customSizingFee > 0 && (
        <div className="flex justify-between">
          <dt className="text-muted">Made-to-measure</dt>
          <dd className="tabular-nums">
            {formatPrice(totals.customSizingFee)}
          </dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt className="text-muted">Delivery</dt>
        <dd className="tabular-nums">
          {totals.shipping === 0 ? (
            <span className="text-success">Free</span>
          ) : (
            formatPrice(totals.shipping)
          )}
        </dd>
      </div>
      <div className="mt-2 flex items-baseline justify-between border-t border-line pt-4">
        <dt className="eyebrow">Total</dt>
        <dd className="text-xl font-semibold tabular-nums">
          {formatPrice(totals.total)}
        </dd>
      </div>
    </dl>
  );
}

export function FreeShippingProgress({
  remaining,
  subtotal,
}: {
  remaining: number;
  subtotal: number;
}) {
  const threshold = siteConfig.shipping.freeShippingThreshold;
  const pct = Math.min((subtotal / threshold) * 100, 100);
  return (
    <div className="flex flex-col gap-2">
      <p className="flex items-center gap-2 text-xs">
        <Truck className="size-4 text-gold" aria-hidden />
        {remaining > 0 ? (
          <span>
            You&apos;re{" "}
            <strong className="tabular-nums">{formatPrice(remaining)}</strong>{" "}
            away from free delivery
          </span>
        ) : (
          <span className="font-semibold">
            You&apos;ve unlocked free delivery ✦
          </span>
        )}
      </p>
      <div
        className="h-1 w-full overflow-hidden bg-bone-dark"
        role="progressbar"
        aria-label="Progress to free delivery"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
      >
        <div
          className="h-full bg-gold transition-[width] duration-700 ease-(--ease-luxe)"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
