"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Landmark, Lock, ShoppingBag } from "lucide-react";
import { useLayoutEffect, useState, type FormEvent } from "react";
import { siteConfig } from "@/config/site";
import { useCart } from "@/hooks/use-cart";
import { useHydrated } from "@/hooks/use-hydrated";
import { createOrderId } from "@/lib/order";
import { describeMeasurements, describeSelection } from "@/lib/sizing";
import {
  checkoutSchema,
  fieldErrors,
  type CheckoutInput,
} from "@/lib/validation";
import { formatPrice } from "@/lib/utils";
import { submitOrder } from "@/services/orders";
import { useOrdersStore } from "@/store/orders";
import type { Order } from "@/types";
import { Button, ButtonLink } from "@/components/ui/button";
import { InputField, TextareaField } from "@/components/ui/field";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { TotalsList } from "@/components/cart/order-summary";
import { ProductImage } from "@/components/product/product-image";

const EMPTY: Required<CheckoutInput> = {
  fullName: "",
  phone: "",
  email: "",
  city: "",
  address: "",
  postalCode: "",
  notes: "",
};

export function CheckoutForm() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { lines, totals, clear } = useCart();
  const addOrder = useOrdersStore((s) => s.addOrder);

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Next keeps visited pages mounted (hidden) — reset the in-flight flag
  // when this page is hidden so returning here doesn't show a stale state.
  useLayoutEffect(() => () => setSubmitting(false), []);

  const set =
    (key: keyof CheckoutInput) => (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [key]: e.target.value }));
      if (errors[key]) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }
    };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const parsed = checkoutSchema.safeParse(values);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      // Focus the first invalid field for keyboard/screen-reader users.
      const first = Object.keys(errs)[0];
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(),
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    const order: Order = {
      id: createOrderId(),
      createdAt: new Date().toISOString(),
      status: "awaiting_payment",
      customer: parsed.data,
      lines: lines.map((l) => ({
        productId: l.productId,
        slug: l.product.slug,
        name: l.product.name,
        color: l.product.color.name,
        image: l.product.images[0].src,
        selection: l.selection,
        quantity: l.quantity,
        unitPrice: l.unitPrice,
      })),
      subtotal: totals.subtotal,
      customSizingFee: totals.customSizingFee,
      shipping: totals.shipping,
      total: totals.total,
    };

    try {
      await submitOrder(order);
      addOrder(order);
      clear();
      router.push(`/order-confirmed?id=${encodeURIComponent(order.id)}`);
    } catch {
      setSubmitError(
        "Something went wrong placing your order. Please try again or contact us on WhatsApp.",
      );
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="container-page grid gap-10 py-14 lg:grid-cols-[1fr_420px]">
        <Skeleton className="h-[560px]" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (lines.length === 0 && !submitting) {
    return (
      <EmptyState
        className="py-28"
        icon={<ShoppingBag className="size-6" strokeWidth={1.5} />}
        title="Nothing to check out"
        description="Your bag is empty. Add a piece or two first."
        action={<ButtonLink href="/shop">Shop the collection</ButtonLink>}
      />
    );
  }

  return (
    <div className="container-page grid gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_420px] lg:gap-16">
      <form
        onSubmit={onSubmit}
        noValidate
        className="flex flex-col gap-10"
        aria-labelledby="checkout-heading"
      >
        <div>
          <p className="eyebrow text-gold">Secure checkout</p>
          <h1
            id="checkout-heading"
            className="mt-2 font-display text-5xl font-medium"
          >
            Delivery details
          </h1>
        </div>

        <fieldset className="grid gap-5 sm:grid-cols-2" disabled={submitting}>
          <legend className="sr-only">Contact & delivery</legend>
          <InputField
            label="Full name"
            name="fullName"
            autoComplete="name"
            maxLength={80}
            value={values.fullName}
            onChange={set("fullName")}
            error={errors.fullName}
            containerClassName="sm:col-span-2"
          />
          <InputField
            label="Mobile (WhatsApp)"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0300 1234567"
            maxLength={16}
            value={values.phone}
            onChange={set("phone")}
            error={errors.phone}
            hint="We'll confirm your order on this number."
          />
          <InputField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            optional
            maxLength={120}
            value={values.email}
            onChange={set("email")}
            error={errors.email}
          />
          <TextareaField
            label="Full address"
            name="address"
            autoComplete="street-address"
            placeholder="House #, street, area / sector"
            maxLength={250}
            rows={3}
            value={values.address}
            onChange={set("address")}
            error={errors.address}
            containerClassName="sm:col-span-2"
          />
          <InputField
            label="City"
            name="city"
            autoComplete="address-level2"
            maxLength={60}
            value={values.city}
            onChange={set("city")}
            error={errors.city}
          />
          <InputField
            label="Postal code"
            name="postalCode"
            autoComplete="postal-code"
            inputMode="numeric"
            optional
            maxLength={6}
            value={values.postalCode}
            onChange={set("postalCode")}
            error={errors.postalCode}
          />
          <TextareaField
            label="Order notes"
            name="notes"
            optional
            maxLength={300}
            rows={2}
            placeholder="Anything we should know?"
            value={values.notes}
            onChange={set("notes")}
            error={errors.notes}
            containerClassName="sm:col-span-2"
          />
        </fieldset>

        <section
          aria-labelledby="payment-heading"
          className="flex flex-col gap-4"
        >
          <h2 id="payment-heading" className="eyebrow">
            Payment
          </h2>
          <div className="flex gap-4 border border-ink bg-bone p-5">
            <Landmark
              className="mt-0.5 size-5 shrink-0 text-gold"
              aria-hidden
            />
            <div className="flex flex-col gap-1.5 text-sm">
              <p className="font-semibold">
                Direct bank transfer · Easypaisa · JazzCash
              </p>
              <p className="leading-relaxed text-muted">
                After you place your order you&apos;ll see our account details
                and your order number. Transfer the total and send us the
                screenshot on WhatsApp — your order is held for{" "}
                {siteConfig.payment.holdHours} hours.
              </p>
            </div>
          </div>
        </section>

        {submitError && (
          <p
            role="alert"
            className="border-l-2 border-danger bg-danger/5 px-4 py-3 text-sm text-danger"
          >
            {submitError}
          </p>
        )}

        <div className="flex flex-col gap-3">
          <Button type="submit" size="lg" fullWidth disabled={submitting}>
            <Lock className="size-3.5" aria-hidden />
            {submitting
              ? "Placing order…"
              : `Place order · ${formatPrice(totals.total)}`}
          </Button>
          <p className="text-center text-xs text-muted">
            By placing your order you agree to our{" "}
            <Link
              href="/policies/terms"
              className="underline underline-offset-2"
            >
              terms
            </Link>{" "}
            and{" "}
            <Link
              href="/policies/privacy"
              className="underline underline-offset-2"
            >
              privacy policy
            </Link>
            .
          </p>
        </div>
      </form>

      <aside
        aria-label="Order summary"
        className="h-fit bg-bone p-6 sm:p-8 lg:sticky lg:top-24"
      >
        <h2 className="eyebrow mb-4">In your bag ({totals.itemCount})</h2>
        <ul className="mb-6 flex flex-col divide-y divide-line">
          {lines.map((l) => (
            <li key={l.key} className="flex gap-4 py-4">
              <div className="relative h-20 w-16 shrink-0">
                <ProductImage image={l.product.images[0]} sizes="64px" />
                <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-paper">
                  {l.quantity}
                </span>
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-semibold">{l.product.name}</p>
                <p className="text-xs text-muted">
                  {l.product.color.name} · {describeSelection(l.selection)}
                </p>
                {l.selection.kind === "custom" && (
                  <p className="text-[0.7rem] text-gold-dark">
                    {describeMeasurements(l.selection.measurements)}
                  </p>
                )}
              </div>
              <p className="text-sm font-semibold tabular-nums">
                {formatPrice(l.lineTotal)}
              </p>
            </li>
          ))}
        </ul>
        <TotalsList totals={totals} />
      </aside>
    </div>
  );
}
