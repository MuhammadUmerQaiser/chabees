"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, m } from "motion/react";
import {
  ArrowRight,
  Check,
  Copy,
  Loader2,
  PackageSearch,
  ReceiptText,
  Search,
  Truck,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useHydrated } from "@/hooks/use-hydrated";
import { whatsappUrl } from "@/lib/order";
import { describeSelection } from "@/lib/sizing";
import { cn, formatDateTime, formatPrice } from "@/lib/utils";
import { trackOrderSchema } from "@/lib/validation";
import { trackOrder } from "@/services/orders";
import { useOrdersStore } from "@/store/orders";
import type { Order } from "@/types";
import { ButtonLink, ExternalButtonLink } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import {
  OrderStatusBadge,
  orderStatusMeta,
} from "@/components/checkout/order-status";
import { OrderTimeline } from "./order-timeline";

type Result =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "found"; order: Order }
  | { kind: "missing"; id: string };

const ease = [0.22, 1, 0.36, 1] as const;

export function TrackOrder() {
  const params = useSearchParams();
  const hydrated = useHydrated();
  const orders = useOrdersStore((s) => s.orders);
  const recent = orders.slice(0, 4);
  const inputId = useId();
  const [value, setValue] = useState(params.get("id") ?? "");
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<Result>({ kind: "idle" });
  const autoTracked = useRef(false);

  async function lookup(raw: string) {
    const parsed = trackOrderSchema.safeParse({ orderId: raw });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      setResult({ kind: "idle" });
      return;
    }
    const id = parsed.data.orderId;
    setError(undefined);
    setValue(id);
    setResult({ kind: "loading" });
    const order = await trackOrder(id);
    setResult(order ? { kind: "found", order } : { kind: "missing", id });
  }

  // Coming from the confirmation page (/track?id=…): track straight away.
  useEffect(() => {
    const id = params.get("id");
    if (!hydrated || !id || autoTracked.current) return;
    autoTracked.current = true;
    void lookup(id);
  }, [hydrated, params]);

  // Keep a shown order in sync if it changes in another tab.
  const live =
    result.kind === "found"
      ? orders.find((o) => o.id === result.order.id)
      : undefined;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void lookup(value);
  }

  return (
    <div className="flex flex-col gap-12">
      <div className="mx-auto w-full max-w-2xl">
        <form onSubmit={onSubmit} noValidate role="search" aria-label="Track an order">
          <label htmlFor={inputId} className="eyebrow mb-3 block text-center">
            Order number
          </label>
          <div
            className={cn(
              "flex flex-col gap-2 border bg-paper p-2 shadow-[0_18px_50px_-30px] shadow-ink/40 transition-colors sm:flex-row sm:items-center",
              error ? "border-danger" : "border-line focus-within:border-ink",
            )}
          >
            <div className="relative flex-1">
              <ReceiptText
                className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-gold"
                aria-hidden
              />
              <input
                id={inputId}
                name="orderId"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  setError(undefined);
                }}
                placeholder="CHB-261208-7KQ4"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={30}
                aria-invalid={error ? true : undefined}
                aria-describedby={`${inputId}-msg`}
                className="h-12 w-full bg-transparent pr-3 pl-11 text-lg font-semibold tracking-[0.08em] uppercase placeholder:font-normal placeholder:tracking-[0.08em] placeholder:text-muted/50 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!hydrated || result.kind === "loading"}
              className="flex h-12 items-center justify-center gap-2 bg-ink px-7 text-[0.7rem] font-semibold tracking-[0.18em] whitespace-nowrap text-paper uppercase transition-colors hover:bg-ink-soft disabled:opacity-50"
            >
              {result.kind === "loading" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Search className="size-4" aria-hidden />
              )}
              Track
            </button>
          </div>
          {error ? (
            <p id={`${inputId}-msg`} role="alert" className="mt-2 text-center text-xs text-danger">
              {error}
            </p>
          ) : (
            <p id={`${inputId}-msg`} className="mt-2 text-center text-xs text-muted">
              You&apos;ll find it on your confirmation page and in your WhatsApp
              order message.
            </p>
          )}
        </form>

        {hydrated && recent.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-muted">Your recent orders:</span>
            {recent.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => void lookup(o.id)}
                className={cn(
                  "border px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors",
                  result.kind === "found" && result.order.id === o.id
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-paper hover:border-ink",
                )}
              >
                {o.id}
              </button>
            ))}
          </div>
        )}
      </div>

      <div aria-live="polite" className="min-w-0">
        <AnimatePresence mode="wait" initial={false}>
          {result.kind === "found" ? (
            <TrackResult key={result.order.id} order={live ?? result.order} />
          ) : result.kind === "missing" ? (
            <Placeholder
              key={`missing-${result.id}`}
              icon={<PackageSearch className="size-6" strokeWidth={1.5} />}
              title="We couldn't find that order"
              text={`No order ${result.id} on this device. Double-check the number — or message us and we'll look it up for you.`}
              action={
                <ExternalButtonLink
                  href={whatsappUrl(`Hi CHABEES! Can you check the status of my order ${result.id}?`)}
                  variant="outline"
                  size="sm"
                >
                  <WhatsAppIcon className="size-3.5" /> Ask on WhatsApp
                </ExternalButtonLink>
              }
            />
          ) : result.kind === "idle" ? (
            <Placeholder
              key="idle"
              icon={<Truck className="size-6" strokeWidth={1.5} />}
              title="Where's my tee?"
              text="Follow every step — payment check, embroidery, packing and delivery to your door."
            />
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Placeholder({
  icon,
  title,
  text,
  action,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <m.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease }}
      className="mx-auto flex max-w-md flex-col items-center gap-3 text-center"
    >
      <span className="flex size-14 items-center justify-center rounded-full bg-bone text-gold">
        {icon}
      </span>
      <h2 className="font-display text-3xl">{title}</h2>
      <p className="text-sm leading-relaxed text-muted">{text}</p>
      {action && <div className="mt-2">{action}</div>}
    </m.div>
  );
}

function TrackResult({ order }: { order: Order }) {
  const { copied, copy } = useCopyToClipboard();
  const items = order.lines.reduce((n, l) => n + l.quantity, 0);
  const meta = orderStatusMeta[order.status];
  const hasCustom = order.lines.some((l) => l.selection.kind === "custom");

  return (
    <m.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.5, ease }}
      className="mx-auto flex max-w-5xl flex-col gap-6"
    >
      {/* Summary */}
      <section className="overflow-hidden border border-line bg-paper">
        <div className="flex flex-col gap-5 bg-ink px-6 py-7 text-paper sm:flex-row sm:items-end sm:justify-between sm:px-8">
          <div className="min-w-0">
            <p className="eyebrow text-gold-light">Order</p>
            <div className="mt-1 flex items-center gap-3">
              <h2 className="font-display text-3xl font-medium tracking-wide whitespace-nowrap sm:text-5xl">
                {order.id}
              </h2>
              <button
                type="button"
                onClick={() => copy(order.id)}
                aria-label={copied ? "Order number copied" : "Copy order number"}
                title="Copy"
                className="flex size-9 shrink-0 items-center justify-center rounded-full text-paper/70 transition-colors hover:bg-paper/10 hover:text-paper"
              >
                {copied ? (
                  <Check className="size-4 text-gold-light" aria-hidden />
                ) : (
                  <Copy className="size-4" aria-hidden />
                )}
              </button>
            </div>
            <p className="mt-1 text-sm text-paper/60">
              Placed {formatDateTime(order.createdAt)}
            </p>
          </div>
          <dl className="flex gap-8 text-sm">
            <div>
              <dt className="text-paper/50">Items</dt>
              <dd className="mt-0.5 font-semibold">{items}</dd>
            </div>
            <div>
              <dt className="text-paper/50">Total</dt>
              <dd className="mt-0.5 font-semibold tabular-nums">
                {formatPrice(order.total)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col gap-4 border-b border-line px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="min-w-0">
            <OrderStatusBadge status={order.status} />
            <p className="mt-3 font-display text-2xl leading-snug sm:text-3xl">
              {meta.description}
            </p>
            {order.status === "processing" && (
              <p className="mt-1 text-sm text-muted">
                {hasCustom
                  ? `Made-to-measure pieces take ${siteConfig.shipping.customDays}.`
                  : `Standard sizes are dispatched in ${siteConfig.shipping.standardDays}.`}
              </p>
            )}
          </div>
          {order.status === "awaiting_payment" && (
            <ButtonLink
              href={`/order-confirmed?id=${encodeURIComponent(order.id)}`}
              variant="gold"
              size="sm"
              className="shrink-0"
            >
              Payment details <ArrowRight className="size-3.5" aria-hidden />
            </ButtonLink>
          )}
        </div>

        <div className="px-6 py-8 sm:px-8 sm:py-10">
          <OrderTimeline order={order} />
        </div>

        {order.shipment && (
          <div className="flex items-start gap-4 border-t border-line bg-bone px-6 py-5 sm:px-8">
            <Truck className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
            <div className="min-w-0">
              <p className="text-sm font-semibold">
                On its way with {order.shipment.courier}
              </p>
              <p className="text-sm break-words text-muted">
                Tracking number{" "}
                <span className="font-semibold text-ink tabular-nums">
                  {order.shipment.trackingNumber}
                </span>{" "}
                — use it on the courier&apos;s website for live updates.
              </p>
            </div>
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Items */}
        <section className="border border-line bg-paper px-6 py-5 sm:px-8">
          <h3 className="eyebrow mb-2">In this order</h3>
          <ul className="flex flex-col divide-y divide-line">
            {order.lines.map((l, i) => (
              <li key={i} className="flex items-center gap-4 py-4">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-bone">
                  <Image
                    src={l.image}
                    alt=""
                    fill
                    sizes="64px"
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
        </section>

        {/* Help */}
        <aside className="flex flex-col justify-between gap-5 border border-line bg-bone px-6 py-6">
          <div>
            <h3 className="font-display text-2xl">Need a hand?</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Questions about this order? Message us — we reply{" "}
              {siteConfig.contact.hours}.
            </p>
          </div>
          <ExternalButtonLink
            href={whatsappUrl(`Hi CHABEES! I have a question about my order ${order.id}.`)}
            variant="primary"
            size="sm"
            fullWidth
          >
            <WhatsAppIcon className="size-3.5" /> Chat on WhatsApp
          </ExternalButtonLink>
        </aside>
      </div>
    </m.article>
  );
}
