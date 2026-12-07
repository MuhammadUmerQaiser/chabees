import type { OrderStatus } from "@/types";
import { cn } from "@/lib/utils";

const STATUS: Record<OrderStatus, { label: string; className: string }> = {
  awaiting_payment: {
    label: "Awaiting payment",
    className: "bg-gold/15 text-gold-dark",
  },
  payment_sent: { label: "Payment shared", className: "bg-ink/8 text-ink" },
  confirmed: { label: "Confirmed", className: "bg-success/10 text-success" },
  shipped: { label: "Shipped", className: "bg-success text-paper" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const s = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 text-[0.6rem] font-bold tracking-[0.18em] uppercase",
        s.className,
      )}
    >
      {s.label}
    </span>
  );
}
