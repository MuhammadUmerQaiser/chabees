import { Check, X } from "lucide-react";
import { cn, formatDateTime } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types";
import { orderStatusMeta } from "@/components/checkout/order-status";

const FLOW: OrderStatus[] = [
  "awaiting_payment",
  "payment_sent",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
];

/** Vertical progress timeline for an order. */
export function OrderTimeline({ order }: { order: Order }) {
  const history = order.history ?? [
    { status: order.status, at: order.createdAt },
  ];
  const reachedAt = (s: OrderStatus) =>
    [...history].reverse().find((e) => e.status === s)?.at;

  if (order.status === "cancelled") {
    return (
      <div className="flex items-start gap-4 border border-danger/30 bg-danger/5 p-5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-danger text-paper">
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

  const current = FLOW.indexOf(order.status);

  return (
    <ol className="flex flex-col">
      {FLOW.map((status, i) => {
        const done = i < current;
        const active = i === current;
        const reached = done || active;
        const at = reachedAt(status);
        const meta = orderStatusMeta[status];
        return (
          <li key={status} className="relative flex gap-4 pb-8 last:pb-0">
            {i < FLOW.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-9 bottom-0 left-[17px] w-px",
                  done ? "bg-ink" : "bg-line",
                )}
              />
            )}
            <span
              className={cn(
                "relative flex size-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                done && "border-ink bg-ink text-paper",
                active && "border-gold bg-gold text-paper ring-4 ring-gold/20",
                !reached && "border-line bg-paper text-muted",
              )}
            >
              {done ? <Check className="size-4" aria-hidden /> : i + 1}
            </span>
            <div className="pt-1.5">
              <p
                className={cn("text-sm font-semibold", !reached && "text-muted")}
              >
                {meta.label}
                {active && <span className="sr-only"> (current step)</span>}
              </p>
              {reached && (
                <p className="mt-0.5 text-sm text-muted">{meta.description}</p>
              )}
              {reached && at && (
                <p className="mt-1 text-xs text-muted/80">
                  {formatDateTime(at)}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
