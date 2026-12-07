"use client";

import { ShoppingBag } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useCart } from "@/hooks/use-cart";
import { useHydrated } from "@/hooks/use-hydrated";
import { useUIStore } from "@/store/ui";
import { formatPrice } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { Drawer } from "@/components/ui/dialog";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { CartLineItem } from "./cart-line-item";
import { FreeShippingProgress } from "./order-summary";

export function CartDrawer() {
  const open = useUIStore((s) => s.cartOpen);
  const close = useUIStore((s) => s.closeCart);
  const pathname = usePathname();
  const hydrated = useHydrated();
  const { lines, totals, setQuantity, removeItem } = useCart();

  useEffect(() => {
    close();
  }, [pathname, close]);

  const empty = hydrated && lines.length === 0;

  return (
    <Drawer
      open={open}
      onClose={close}
      title={`Your bag${totals.itemCount ? ` (${totals.itemCount})` : ""}`}
      footer={
        !empty && hydrated ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-baseline justify-between">
              <span className="eyebrow">Subtotal</span>
              <span className="text-lg font-semibold tabular-nums">
                {formatPrice(totals.subtotal + totals.customSizingFee)}
              </span>
            </div>
            <p className="-mt-2 text-xs text-muted">
              Delivery calculated at checkout. Pay by bank transfer.
            </p>
            <ButtonLink href="/checkout" fullWidth size="lg">
              Checkout
            </ButtonLink>
            <ButtonLink href="/cart" variant="link" className="self-center">
              View bag
            </ButtonLink>
          </div>
        ) : undefined
      }
    >
      {!hydrated ? (
        <div className="flex flex-col gap-4 p-6">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : empty ? (
        <EmptyState
          icon={<ShoppingBag className="size-6" strokeWidth={1.5} />}
          title="Your bag is empty"
          description="Hand-embroidered pieces are waiting for you."
          action={
            <ButtonLink href="/shop" onNavigate={close}>
              Shop the collection
            </ButtonLink>
          }
        />
      ) : (
        <div className="px-5 sm:px-6">
          <div className="pt-5">
            <FreeShippingProgress
              remaining={totals.remainingForFreeShipping}
              subtotal={totals.subtotal}
            />
          </div>
          <ul className="divide-y divide-line">
            {lines.map((line) => (
              <CartLineItem
                key={line.key}
                line={line}
                onQuantityChange={(q) => setQuantity(line.key, q)}
                onRemove={() => removeItem(line.key)}
                onNavigate={close}
              />
            ))}
          </ul>
        </div>
      )}
    </Drawer>
  );
}
