"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { m } from "motion/react";
import { PackageSearch, Search, Truck } from "lucide-react";
import { useHydrated } from "@/hooks/use-hydrated";
import { describeSelection } from "@/lib/sizing";
import { formatDateTime, formatPrice } from "@/lib/utils";
import { fieldErrors, trackOrderSchema } from "@/lib/validation";
import { trackOrder } from "@/services/orders";
import type { Order } from "@/types";
import { Button, ButtonLink } from "@/components/ui/button";
import { InputField } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/misc";
import { OrderStatusBadge } from "@/components/checkout/order-status";
import { OrderTimeline } from "./order-timeline";

type Result = { kind: "found"; order: Order } | { kind: "missing" } | null;

export function TrackOrder() {
  const params = useSearchParams();
  const hydrated = useHydrated();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Result>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = trackOrderSchema.safeParse(data);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      setResult(null);
      return;
    }
    setErrors({});
    setPending(true);
    try {
      const order = await trackOrder(parsed.data.orderId, parsed.data.phone);
      setResult(order ? { kind: "found", order } : { kind: "missing" });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-16">
      <form
        onSubmit={onSubmit}
        noValidate
        className="flex h-fit flex-col gap-5 border border-line p-6 sm:p-8"
        aria-label="Track your order"
      >
        <InputField
          label="Order number"
          name="orderId"
          placeholder="CHB-261208-7KQ4"
          defaultValue={params.get("id") ?? ""}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          error={errors.orderId}
          hint="Shown on your confirmation page and WhatsApp message."
        />
        <InputField
          label="Mobile number"
          name="phone"
          type="tel"
          inputMode="tel"
          placeholder="0300 1234567"
          autoComplete="tel"
          error={errors.phone}
          hint="The number you used at checkout."
        />
        <Button type="submit" fullWidth disabled={!hydrated || pending}>
          <Search className="size-4" aria-hidden />
          {pending ? "Searching…" : "Track order"}
        </Button>
      </form>

      <div aria-live="polite" className="min-w-0">
        {result === null && (
          <EmptyState
            className="border border-dashed border-line py-16"
            icon={<Truck className="size-6" strokeWidth={1.5} />}
            title="Where's my tee?"
            description="Enter your order number and mobile number to see each step — from payment to your doorstep."
          />
        )}
        {result?.kind === "missing" && (
          <EmptyState
            className="border border-dashed border-line py-16"
            icon={<PackageSearch className="size-6" strokeWidth={1.5} />}
            title="No matching order"
            description="Check the order number and mobile number. Orders can be tracked from the device they were placed on — or message us on WhatsApp and we'll help."
            action={
              <ButtonLink href="/contact" variant="outline">
                Contact us
              </ButtonLink>
            }
          />
        )}
        {result?.kind === "found" && <TrackResult order={result.order} />}
      </div>
    </div>
  );
}

function TrackResult({ order }: { order: Order }) {
  const items = order.lines.reduce((n, l) => n + l.quantity, 0);

  return (
    <m.article
      key={order.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col gap-8"
    >
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="eyebrow text-gold">Order</p>
          <h2 className="mt-1 font-display text-4xl font-medium">{order.id}</h2>
          <p className="mt-1 text-sm text-muted">
            Placed {formatDateTime(order.createdAt)} · {items}{" "}
            {items === 1 ? "item" : "items"} · {formatPrice(order.total)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </header>

      {order.shipment && (
        <div className="flex items-start gap-4 bg-bone p-5">
          <Truck className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
          <div className="min-w-0">
            <p className="text-sm font-semibold">
              Shipped with {order.shipment.courier}
            </p>
            <p className="text-sm break-words text-muted">
              Tracking number:{" "}
              <span className="font-semibold text-ink tabular-nums">
                {order.shipment.trackingNumber}
              </span>
            </p>
          </div>
        </div>
      )}

      <OrderTimeline order={order} />

      {order.status === "awaiting_payment" && (
        <ButtonLink
          href={`/order-confirmed?id=${encodeURIComponent(order.id)}`}
          variant="gold"
          className="self-start"
        >
          See payment details
        </ButtonLink>
      )}

      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {order.lines.map((l, i) => (
          <li key={i} className="flex items-center gap-4 py-4">
            <div className="relative h-16 w-13 shrink-0 overflow-hidden bg-bone">
              <Image
                src={l.image}
                alt=""
                fill
                sizes="52px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{l.name}</p>
              <p className="text-xs text-muted">
                {l.color} · {describeSelection(l.selection)} × {l.quantity}
              </p>
            </div>
            <p className="text-sm font-semibold tabular-nums">
              {formatPrice(l.unitPrice * l.quantity)}
            </p>
          </li>
        ))}
      </ul>
    </m.article>
  );
}
