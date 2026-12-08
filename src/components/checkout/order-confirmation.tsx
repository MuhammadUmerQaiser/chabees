"use client";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { m } from "motion/react";
import { Check, Clock, PackageSearch } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useHydrated } from "@/hooks/use-hydrated";
import { buildOrderMessage, whatsappUrl } from "@/lib/order";
import { describeMeasurements, describeSelection } from "@/lib/sizing";
import { formatDateTime, formatPrice } from "@/lib/utils";
import { useOrdersStore } from "@/store/orders";
import { ButtonLink, ExternalButtonLink } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { TotalsList } from "@/components/cart/order-summary";
import { BankDetails, CopyRow } from "./bank-details";
import { OrderStatusBadge } from "./order-status";

export function OrderConfirmation() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const hydrated = useHydrated();
  const order = useOrdersStore((s) => s.orders.find((o) => o.id === id));
  const markPaymentSent = useOrdersStore((s) => s.markPaymentSent);

  if (!hydrated) return <ConfirmationSkeleton />;

  if (!order) {
    return (
      <EmptyState
        className="py-28"
        icon={<PackageSearch className="size-6" strokeWidth={1.5} />}
        title="Order not found"
        description="We couldn't find this order on this device. Orders are saved in the browser you placed them from."
        action={<ButtonLink href="/orders">View my orders</ButtonLink>}
      />
    );
  }

  const waLink = whatsappUrl(buildOrderMessage(order));

  return (
    <div className="container-page py-12 sm:py-16">
      <header className="flex flex-col items-center gap-4 text-center">
        <m.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="flex size-16 items-center justify-center rounded-full bg-ink text-gold-light"
        >
          <Check className="size-7" strokeWidth={2} />
        </m.span>
        <p className="eyebrow text-gold">Order placed</p>
        <h1 className="font-display text-5xl font-medium sm:text-6xl">
          Shukriya, {order.customer.fullName.split(" ")[0]}!
        </h1>
        <p className="max-w-lg text-muted">
          Two quick steps and your order is confirmed. We&apos;re holding it for{" "}
          {siteConfig.payment.holdHours} hours.
        </p>
        <div className="mt-2 flex items-center gap-3">
          <OrderStatusBadge status={order.status} />
          <span className="text-xs text-muted">
            {formatDateTime(order.createdAt)}
          </span>
        </div>
      </header>

      <div className="mx-auto mt-14 grid max-w-5xl gap-10 lg:grid-cols-[1fr_380px]">
        <ol className="flex flex-col gap-10">
          {/* Step 1 */}
          <li className="flex flex-col gap-5">
            <StepTitle n={1} title={`Transfer ${formatPrice(order.total)}`} />
            <div className="border border-gold/50 bg-bone p-5">
              <dl className="grid gap-x-6 sm:grid-cols-2">
                <CopyRow
                  label="Your order number (use as reference)"
                  value={order.id}
                  copyValue={order.id}
                />
                <CopyRow
                  label="Amount to transfer"
                  value={formatPrice(order.total)}
                  copyValue={String(order.total)}
                />
              </dl>
            </div>
            <BankDetails />
            <p className="flex items-start gap-2 text-xs text-muted">
              <Clock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Please add your order number in the transfer description. We never
              ask for your PIN, password or OTP.
            </p>
          </li>

          {/* Step 2 */}
          <li className="flex flex-col gap-5">
            <StepTitle n={2} title="Send us your order & payment screenshot" />
            <p className="text-sm leading-relaxed text-muted">
              Tap below to open WhatsApp with your order details already filled
              in, then attach the payment screenshot. We&apos;ll confirm and
              dispatch — standard sizes in {siteConfig.shipping.standardDays}.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ExternalButtonLink
                href={waLink}
                size="lg"
                onClick={() => markPaymentSent(order.id)}
                className="bg-whatsapp text-paper hover:bg-whatsapp-dark"
              >
                <WhatsAppIcon className="size-4" /> Send on WhatsApp
              </ExternalButtonLink>
              <ExternalButtonLink
                href={`mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(`Order ${order.id}`)}&body=${encodeURIComponent(buildOrderMessage(order))}`}
                variant="outline"
                size="lg"
              >
                Email instead
              </ExternalButtonLink>
            </div>
          </li>
        </ol>

        <aside aria-label="Order details" className="h-fit bg-bone p-6 sm:p-8">
          <h2 className="eyebrow mb-4">Order {order.id}</h2>
          <ul className="mb-6 flex flex-col divide-y divide-line">
            {order.lines.map((l, i) => (
              <li key={i} className="flex gap-4 py-4">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-paper">
                  <Image
                    src={l.image}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <Link
                    href={`/products/${l.slug}`}
                    className="font-semibold hover:text-gold-dark"
                  >
                    {l.name}
                  </Link>
                  <p className="text-xs text-muted">
                    {l.color} · {describeSelection(l.selection)} · ×{l.quantity}
                  </p>
                  {l.selection.kind === "custom" && (
                    <p className="text-[0.7rem] text-gold-dark">
                      {describeMeasurements(l.selection.measurements)}
                    </p>
                  )}
                </div>
                <p className="text-sm font-semibold tabular-nums">
                  {formatPrice(l.unitPrice * l.quantity)}
                </p>
              </li>
            ))}
          </ul>
          <TotalsList totals={order} />
          <div className="mt-6 border-t border-line pt-5 text-sm">
            <p className="eyebrow mb-2">Delivering to</p>
            <address className="leading-relaxed text-ink-soft not-italic">
              {order.customer.fullName}
              <br />
              {order.customer.address}
              <br />
              {order.customer.city} {order.customer.postalCode}
              <br />
              {order.customer.phone}
            </address>
          </div>
          <ButtonLink
            href={`/track?id=${encodeURIComponent(order.id)}`}
            variant="outline"
            size="sm"
            fullWidth
            className="mt-6"
          >
            Track this order
          </ButtonLink>
        </aside>
      </div>
    </div>
  );
}

function StepTitle({ n, title }: { n: number; title: string }) {
  return (
    <h2 className="flex items-center gap-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-ink font-display text-lg">
        {n}
      </span>
      <span className="font-display text-3xl">{title}</span>
    </h2>
  );
}

export function ConfirmationSkeleton() {
  return (
    <div className="container-page flex flex-col items-center gap-6 py-16">
      <Skeleton className="size-16 rounded-full" />
      <Skeleton className="h-12 w-80" />
      <div className="mt-10 grid w-full max-w-5xl gap-10 lg:grid-cols-[1fr_380px]">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    </div>
  );
}
