"use client";

import { Landmark, Ruler, Scissors, ShieldCheck, Truck } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import {
  measurementGuide,
  sizeChart,
  customSizeLimits,
} from "@/data/size-chart";
import { customMeasurementsSchema, fieldErrors } from "@/lib/validation";
import { cn, formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";
import {
  SIZES,
  type Product,
  type SizeSelection,
  type StandardSize,
} from "@/types";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { InputField, TextareaField } from "@/components/ui/field";
import { Price } from "@/components/ui/price";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { SizeGuide } from "@/components/size/size-guide";
import { FavoriteButton } from "./favorite-button";

type Mode = "standard" | "custom";
type CustomValues = Record<
  "chest" | "length" | "shoulder" | "sleeve" | "note",
  string
>;

const EMPTY_CUSTOM: CustomValues = {
  chest: "",
  length: "",
  shoulder: "",
  sleeve: "",
  note: "",
};

export function ProductPurchase({ product }: { product: Product }) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);

  const [mode, setMode] = useState<Mode>("standard");
  const [size, setSize] = useState<StandardSize | null>(null);
  const [custom, setCustom] = useState<CustomValues>(EMPTY_CUSTOM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [guideOpen, setGuideOpen] = useState(false);
  const sizeErrorId = useId();

  const ctaRef = useRef<HTMLDivElement>(null);
  const [showSticky, setShowSticky] = useState(false);

  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) =>
      setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const unitPrice =
    product.price + (mode === "custom" ? siteConfig.customSizing.fee : 0);

  /** Validate the current choice and return a SizeSelection, or null with errors set. */
  const buildSelection = (): SizeSelection | null => {
    if (mode === "standard") {
      if (!size) {
        setErrors({ size: "Please select a size" });
        ctaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        return null;
      }
      setErrors({});
      return { kind: "standard", size };
    }
    const parsed = customMeasurementsSchema.safeParse({
      ...custom,
      note: custom.note || undefined,
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return null;
    }
    setErrors({});
    return { kind: "custom", measurements: parsed.data };
  };

  const handleAdd = (buyNow = false) => {
    const selection = buildSelection();
    if (!selection) return;
    addItem(product.id, selection, quantity);
    if (buyNow) router.push("/checkout");
    else openCart();
  };

  const prefillFromSize = (s: StandardSize) => {
    const row = sizeChart.find((r) => r.size === s);
    if (!row) return;
    setCustom((c) => ({
      ...c,
      chest: String(row.chest),
      length: String(row.length),
      shoulder: String(row.shoulder),
      sleeve: String(row.sleeve),
    }));
    setErrors({});
  };

  return (
    <div className="flex flex-col gap-7">
      {/* Size mode switch */}
      <div ref={ctaRef} className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="eyebrow">
            Size
            {mode === "standard" && size && (
              <span className="ml-2 text-gold">— {size}</span>
            )}
          </span>
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold underline decoration-gold underline-offset-4 hover:text-gold-dark"
          >
            <Ruler className="size-3.5" aria-hidden /> Size guide
          </button>
        </div>

        <div
          role="radiogroup"
          aria-label="Choose a size"
          aria-describedby={errors.size ? sizeErrorId : undefined}
          className="grid grid-cols-3 gap-2 sm:grid-cols-6"
        >
          {SIZES.map((s) => {
            const soldOut = product.soldOutSizes.includes(s);
            const selected = mode === "standard" && size === s;
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={soldOut}
                onClick={() => {
                  setMode("standard");
                  setSize(s);
                  setErrors({});
                }}
                aria-label={soldOut ? `${s} — sold out` : s}
                className={cn(
                  "relative h-12 border text-sm font-semibold transition-all duration-200",
                  selected
                    ? "border-ink bg-ink text-paper"
                    : "border-line hover:border-ink",
                  soldOut &&
                    "cursor-not-allowed text-muted/50 hover:border-line after:absolute after:inset-0 after:m-auto after:h-px after:w-[70%] after:-rotate-[25deg] after:bg-muted/40",
                  errors.size && !selected && "border-danger/50",
                )}
              >
                {s}
              </button>
            );
          })}
          {product.allowCustomSize && (
            <button
              type="button"
              role="radio"
              aria-checked={mode === "custom"}
              onClick={() => {
                setMode("custom");
                setErrors({});
              }}
              className={cn(
                "col-span-full flex h-12 items-center justify-center gap-2 border text-xs font-bold tracking-[0.14em] uppercase transition-all duration-200",
                mode === "custom"
                  ? "border-gold bg-gold text-paper"
                  : "border-gold/60 text-gold-dark hover:border-gold hover:bg-gold/5",
              )}
            >
              <Scissors className="size-3.5" aria-hidden />
              Custom size — made to measure
            </button>
          )}
        </div>
        {errors.size && (
          <p
            id={sizeErrorId}
            role="alert"
            className="-mt-1 text-xs text-danger"
          >
            {errors.size}
          </p>
        )}

        {/* Made-to-measure form */}
        <AnimatePresence initial={false}>
          {mode === "custom" && (
            <m.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-4 border border-gold/40 bg-bone/60 p-4 sm:p-5">
                <div className="flex flex-col gap-1">
                  <p className="font-display text-2xl">Made to measure</p>
                  <p className="text-xs leading-relaxed text-muted">
                    Enter garment measurements in inches. +
                    {formatPrice(siteConfig.customSizing.fee)} · ships in{" "}
                    {siteConfig.shipping.customDays}.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-muted">Start from:</span>
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => prefillFromSize(s)}
                      className="border border-line bg-paper px-2.5 py-1 text-xs font-semibold transition-colors hover:border-ink"
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {measurementGuide.map((g) => {
                    const limits = customSizeLimits[g.key];
                    return (
                      <InputField
                        key={g.key}
                        label={`${g.letter} · ${g.label}`}
                        type="number"
                        inputMode="decimal"
                        step={0.5}
                        min={limits.min}
                        max={limits.max}
                        placeholder={`${limits.min}–${limits.max}`}
                        suffix="in"
                        value={custom[g.key]}
                        onChange={(e) =>
                          setCustom((c) => ({ ...c, [g.key]: e.target.value }))
                        }
                        error={errors[g.key]}
                      />
                    );
                  })}
                </div>
                <TextareaField
                  label="Notes for our tailor"
                  optional
                  maxLength={200}
                  rows={2}
                  placeholder="e.g. slightly shorter sleeves, I'm 6'1″"
                  value={custom.note}
                  onChange={(e) =>
                    setCustom((c) => ({ ...c, note: e.target.value }))
                  }
                  error={errors.note}
                  className="min-h-16"
                />
                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  className="self-start text-xs font-semibold underline decoration-gold underline-offset-4"
                >
                  Not sure how to measure?
                </button>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quantity + CTAs */}
      <div className="flex flex-col gap-3">
        <div className="flex gap-3">
          <QuantityStepper value={quantity} onChange={setQuantity} max={10} />
          <Button
            onClick={() => handleAdd()}
            className="min-w-0 flex-1 px-3 sm:px-6"
            size="md"
          >
            Add to bag
            <span className="hidden sm:inline">
              {" "}
              · {formatPrice(unitPrice * quantity)}
            </span>
          </Button>
          <FavoriteButton
            productId={product.id}
            productName={product.name}
            variant="outline"
          />
        </div>
        <Button variant="outline" onClick={() => handleAdd(true)} fullWidth>
          Buy it now
        </Button>
      </div>

      {/* Assurance */}
      <ul className="grid gap-3 border-y border-line py-5 text-sm">
        {[
          {
            icon: Truck,
            text: `Free delivery over ${formatPrice(siteConfig.shipping.freeShippingThreshold)} · ${siteConfig.shipping.standardDays}`,
          },
          { icon: Scissors, text: "Made-to-measure available on this piece" },
          {
            icon: Landmark,
            text: "Pay by direct bank transfer / Easypaisa / JazzCash",
          },
          { icon: ShieldCheck, text: "7-day size exchange on standard sizes" },
        ].map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3 text-ink-soft">
            <Icon
              className="size-4 shrink-0 text-gold"
              strokeWidth={1.5}
              aria-hidden
            />
            {text}
          </li>
        ))}
      </ul>

      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="Size guide"
        size="lg"
      >
        <SizeGuide
          onSelectSize={(s) => {
            setMode("standard");
            setSize(s);
            setErrors({});
            setGuideOpen(false);
          }}
        />
      </Modal>

      {/* Mobile sticky add-to-bag */}
      <AnimatePresence>
        {showSticky && (
          <m.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.35 }}
            className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold tracking-wider uppercase">
                {product.name}
              </p>
              <Price
                amount={product.price}
                compareAt={product.compareAtPrice}
                size="sm"
              />
            </div>
            <Button size="sm" onClick={() => handleAdd()}>
              {mode === "standard" && !size ? "Select size" : "Add to bag"}
            </Button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
