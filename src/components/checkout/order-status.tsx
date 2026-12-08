import type { OrderStatus } from "@/types";
import { cn } from "@/lib/utils";

export const orderStatusMeta: Record<
  OrderStatus,
  { label: string; description: string; className: string }
> = {
  awaiting_payment: {
    label: "Awaiting payment",
    description: "Order placed — waiting for your bank transfer.",
    className: "bg-gold/15 text-gold-dark",
  },
  payment_sent: {
    label: "Payment shared",
    description: "Payment screenshot shared — we're verifying it.",
    className: "bg-ink/8 text-ink",
  },
  confirmed: {
    label: "Confirmed",
    description: "Payment verified. Your order is confirmed.",
    className: "bg-success/10 text-success",
  },
  processing: {
    label: "In the atelier",
    description: "Your tee is being embroidered, finished and packed.",
    className: "bg-success/10 text-success",
  },
  shipped: {
    label: "Shipped",
    description: "Handed to the courier and on its way to you.",
    className: "bg-success text-paper",
  },
  delivered: {
    label: "Delivered",
    description: "Delivered. Enjoy wearing it!",
    className: "bg-ink text-paper",
  },
  cancelled: {
    label: "Cancelled",
    description: "This order was cancelled.",
    className: "bg-danger/10 text-danger",
  },
};

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  const s = orderStatusMeta[status];
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 text-[0.6rem] font-bold tracking-[0.18em] whitespace-nowrap uppercase",
        s.className,
        className,
      )}
    >
      {s.label}
    </span>
  );
}
