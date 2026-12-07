"use client";

import { Landmark, ShieldCheck, ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { useHydrated } from "@/hooks/use-hydrated";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { CartLineItem } from "./cart-line-item";
import { FreeShippingProgress, TotalsList } from "./order-summary";

export function CartView() {
  const hydrated = useHydrated();
  const { lines, totals, setQuantity, removeItem } = useCart();

  if (!hydrated) {
    return (
      <div className="container-page grid gap-10 py-14 lg:grid-cols-[1fr_400px]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <EmptyState
        className="py-28"
        icon={<ShoppingBag className="size-6" strokeWidth={1.5} />}
        title="Your bag is empty"
        description="Looks like you haven't added anything yet."
        action={<ButtonLink href="/shop">Shop the collection</ButtonLink>}
      />
    );
  }

  return (
    <div className="container-page grid gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_400px] lg:gap-16">
      <section aria-labelledby="bag-heading">
        <h1 id="bag-heading" className="font-display text-5xl font-medium">
          Your bag{" "}
          <span className="text-2xl text-muted">({totals.itemCount})</span>
        </h1>
        <div className="mt-6 max-w-md">
          <FreeShippingProgress
            remaining={totals.remainingForFreeShipping}
            subtotal={totals.subtotal}
          />
        </div>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {lines.map((line) => (
            <CartLineItem
              key={line.key}
              line={line}
              size="lg"
              onQuantityChange={(q) => setQuantity(line.key, q)}
              onRemove={() => removeItem(line.key)}
            />
          ))}
        </ul>
        <ButtonLink href="/shop" variant="link" className="mt-6">
          ← Continue shopping
        </ButtonLink>
      </section>

      <aside
        aria-label="Order summary"
        className="h-fit bg-bone p-6 sm:p-8 lg:sticky lg:top-24"
      >
        <h2 className="eyebrow mb-6">Order summary</h2>
        <TotalsList totals={totals} />
        <ButtonLink href="/checkout" fullWidth size="lg" className="mt-8">
          Proceed to checkout
        </ButtonLink>
        <ul className="mt-6 flex flex-col gap-3 text-xs text-muted">
          <li className="flex items-center gap-2">
            <Landmark className="size-4 text-gold" aria-hidden /> Pay by bank
            transfer, Easypaisa or JazzCash
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-gold" aria-hidden /> We never
            ask for card details or OTPs
          </li>
        </ul>
      </aside>
    </div>
  );
}
