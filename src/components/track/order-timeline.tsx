"use client";

import { m } from "motion/react";
import {
  BadgeCheck,
  Check,
  Home,
  Scissors,
  Send,
  Truck,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn, formatDateTime } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types";
import { orderStatusMeta } from "@/components/checkout/order-status";

const FLOW: { status: OrderStatus; icon: LucideIcon; short: string }[] = [
  { status: "awaiting_payment", icon: Wallet, short: "Placed" },
  { status: "payment_sent", icon: Send, short: "Paid" },
  { status: "confirmed", icon: BadgeCheck, short: "Confirmed" },
  { status: "processing", icon: Scissors, short: "Crafting" },
  { status: "shipped", icon: Truck, short: "Shipped" },
  { status: "delivered", icon: Home, short: "Delivered" },
];

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Order progress: a vertical list on mobile and a horizontal stepper from
 * `sm` up. It's one list, so screen readers hear it once.
 */
export function OrderTimeline({ order }: { order: Order }) {
  const history = order.history ?? [
    { status: order.status, at: order.createdAt },
  ];
  const reachedAt = (s: OrderStatus) =>
    [...history].reverse().find((e) => e.status === s)?.at;

  if (order.status === "cancelled") {
    return (
      <div className="flex items-start gap-4 border border-danger/30 bg-danger/5 p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-danger text-paper">
          <X className="size-4" aria-hidden />
        </span>
        <div>
          <p className="font-semibold">{orderStatusMeta.cancelled.label}</p>
          <p className="text-sm text-muted">
            {orderStatusMeta.cancelled.description} Questions? Message us on
            WhatsApp with your order number.
          </p>
        </div>
      </div>
    );
  }

  const current = FLOW.findIndex((f) => f.status === order.status);

  return (
    <ol
      className="grid gap-0 sm:grid-cols-6"
      aria-label={`Order progress: step ${current + 1} of ${FLOW.length}`}
    >
      {FLOW.map(({ status, icon: Icon, short }, i) => {
        const done = i < current;
        const active = i === current;
        const reached = done || active;
        const at = reachedAt(status);
        const meta = orderStatusMeta[status];
        const isLast = i === FLOW.length - 1;

        return (
          <li
            key={status}
            aria-current={active ? "step" : undefined}
            className="relative flex gap-4 pb-8 last:pb-0 sm:flex-col sm:items-center sm:gap-3 sm:pb-0 sm:text-center"
          >
            {/* Connector to the next step: vertical on mobile, horizontal on sm+ */}
            {!isLast && (
              <span
                aria-hidden
                className="absolute top-10 bottom-0 left-5 w-px bg-line sm:top-5 sm:right-auto sm:bottom-auto sm:left-1/2 sm:h-px sm:w-full"
              >
                <m.span
                  className="absolute inset-0 origin-top bg-ink sm:origin-left"
                  initial={false}
                  animate={{ scale: done ? 1 : 0 }}
                  transition={{ duration: 0.6, delay: 0.15 + i * 0.12, ease }}
                />
              </span>
            )}

            <m.span
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, delay: i * 0.08, ease }}
              className={cn(
                "relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border transition-colors",
                done && "border-ink bg-ink text-paper",
                active && "border-gold bg-gold text-paper",
                !reached && "border-line bg-paper text-muted/70",
              )}
            >
              {active && (
                <span
                  aria-hidden
                  className="absolute inset-0 animate-ping rounded-full bg-gold/30 motion-reduce:hidden"
                />
              )}
              {done ? (
                <Check className="size-4" aria-hidden />
              ) : (
                <Icon className="size-4" aria-hidden />
              )}
            </m.span>

            <div className="min-w-0 pt-2 sm:pt-0">
              <p
                className={cn(
                  "text-sm font-semibold",
                  !reached && "text-muted",
                  active && "text-gold-dark",
                )}
              >
                <span className="sm:hidden">{meta.label}</span>
                <span className="hidden sm:inline">{short}</span>
                {active && <span className="sr-only"> (current)</span>}
              </p>
              {reached && at && (
                <p className="mt-0.5 text-xs text-muted">{formatDateTime(at)}</p>
              )}
              {active && (
                <p className="mt-1 text-sm text-muted sm:hidden">
                  {meta.description}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
