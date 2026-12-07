"use client";

import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Package } from "lucide-react";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatDateTime, formatPrice } from "@/lib/utils";
import { useOrdersStore } from "@/store/orders";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { OrderStatusBadge } from "./order-status";

export function OrdersList() {
  const hydrated = useHydrated();
  const orders = useOrdersStore((s) => s.orders);

  if (!hydrated) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={<Package className="size-6" strokeWidth={1.5} />}
        title="No orders yet"
        description="Orders you place from this browser will appear here."
        action={<ButtonLink href="/shop">Start shopping</ButtonLink>}
      />
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-line border-y border-line">
      {orders.map((o) => (
        <li key={o.id}>
          <Link
            href={`/order-confirmed?id=${encodeURIComponent(o.id)}`}
            className="group flex items-center gap-5 py-5 transition-colors hover:bg-bone sm:px-4"
          >
            <div className="flex -space-x-4">
              {o.lines.slice(0, 3).map((l, i) => (
                <div
                  key={i}
                  className="relative h-16 w-13 overflow-hidden border-2 border-paper bg-bone"
                >
                  <Image
                    src={l.image}
                    alt=""
                    fill
                    sizes="52px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold tracking-wide">{o.id}</p>
              <p className="text-xs text-muted">
                {formatDateTime(o.createdAt)} ·{" "}
                {o.lines.reduce((n, l) => n + l.quantity, 0)} items
              </p>
            </div>
            <div className="hidden sm:block">
              <OrderStatusBadge status={o.status} />
            </div>
            <p className="font-semibold tabular-nums">{formatPrice(o.total)}</p>
            <ChevronRight
              className="size-4 text-muted transition-transform group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
