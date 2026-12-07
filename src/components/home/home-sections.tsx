import Link from "next/link";
import {
  ArrowUpRight,
  Landmark,
  MessageCircle,
  PackageCheck,
  Ruler,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type { Product, ProductImage as ProductImageType } from "@/types";
import { formatPrice } from "@/lib/utils";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { Ornament } from "@/components/ui/misc";
import { Price } from "@/components/ui/price";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProductCard } from "@/components/product/product-card";
import { ProductImage } from "@/components/product/product-image";
import { TeeDiagram } from "@/components/size/tee-diagram";

/* ── Product grid section ──────────────────────────────────── */
export function ProductsSection({
  eyebrow,
  title,
  products,
}: {
  eyebrow: string;
  title: string;
  products: Product[];
}) {
  return (
    <section className="container-page py-20 sm:py-28">
      <Reveal>
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          action={
            <ButtonLink
              href="/shop"
              variant="link"
              size="sm"
              className="self-start md:self-auto"
            >
              View all <ArrowUpRight className="size-3.5" />
            </ButtonLink>
          }
        />
      </Reveal>
      <Stagger className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
        {products.map((p) => (
          <StaggerItem key={p.id}>
            <ProductCard product={p} />
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

/* ── Signature piece spotlight ─────────────────────────────── */
export function Spotlight({ product }: { product: Product }) {
  const [back, front] = product.images;
  return (
    <section className="bg-bone">
      <div className="container-page grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20">
        <Reveal className="grid grid-cols-5 gap-4">
          <div className="relative col-span-3 aspect-[4/5]">
            <ProductImage image={back} sizes="(min-width: 1024px) 30vw, 60vw" />
          </div>
          <div className="relative col-span-2 mt-16 aspect-[4/5]">
            <ProductImage
              image={front}
              sizes="(min-width: 1024px) 20vw, 40vw"
            />
          </div>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-col gap-6">
          <p className="eyebrow text-gold">The signature piece</p>
          <h2 className="font-display text-5xl leading-[1.02] font-medium sm:text-6xl">
            {product.name.replace(" Tee", "")}
            <span className="block text-3xl text-muted italic sm:text-4xl">
              a garden on your back
            </span>
          </h2>
          <p className="max-w-lg leading-relaxed text-ink-soft">
            {product.description}
          </p>
          <ul className="grid grid-cols-2 gap-3 text-sm">
            {[
              `${product.gsm} GSM cotton`,
              product.fit + " fit",
              "Back + chest + sleeve work",
              "Made to measure",
            ].map((f) => (
              <li key={f} className="flex items-center gap-2">
                <span className="size-1.5 rotate-45 bg-gold" aria-hidden /> {f}
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap items-center gap-6">
            <ButtonLink href={`/products/${product.slug}`} size="lg">
              Discover
            </ButtonLink>
            <Price
              amount={product.price}
              compareAt={product.compareAtPrice}
              size="lg"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ── Craft / details mosaic ────────────────────────────────── */
export function CraftSection({ details }: { details: ProductImageType[] }) {
  const [wide, tall1, tall2, sq] = details;
  return (
    <section className="container-page py-20 sm:py-28">
      <Reveal>
        <SectionHeading
          align="center"
          eyebrow="In the details"
          title={
            <>
              Every thread <span className="italic">tells a story</span>
            </>
          }
          description="Motifs drawn from Mughal gardens and miniature paintings — cypress for eternity, the lotus for grace, the bulbul for longing — embroidered and finished by hand."
        />
      </Reveal>
      <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-4 md:grid-rows-2">
        <Reveal className="relative col-span-2 aspect-[16/9] md:row-span-1 md:aspect-auto">
          <ProductImage image={wide} sizes="(min-width: 768px) 50vw, 100vw" />
        </Reveal>
        <Reveal
          delay={0.05}
          className="relative aspect-[3/4] md:row-span-2 md:aspect-auto"
        >
          <ProductImage image={tall1} sizes="(min-width: 768px) 25vw, 50vw" />
        </Reveal>
        <Reveal
          delay={0.1}
          className="relative aspect-[3/4] md:row-span-2 md:aspect-auto"
        >
          <ProductImage image={tall2} sizes="(min-width: 768px) 25vw, 50vw" />
        </Reveal>
        <Reveal
          delay={0.15}
          className="relative col-span-2 aspect-[16/9] md:aspect-auto md:min-h-64"
        >
          <ProductImage image={sq} sizes="(min-width: 768px) 50vw, 100vw" />
        </Reveal>
      </div>
    </section>
  );
}

/* ── Made to measure ───────────────────────────────────────── */
export function MadeToMeasure() {
  return (
    <section className="bg-ink text-paper">
      <div className="container-page grid items-center gap-14 py-20 sm:py-28 lg:grid-cols-2">
        <Reveal className="flex flex-col gap-6">
          <p className="eyebrow text-gold-light">Made to measure</p>
          <h2 className="font-display text-5xl leading-[1.02] font-medium sm:text-6xl">
            Your size. <span className="italic text-gold-light">Exactly.</span>
          </h2>
          <p className="max-w-lg leading-relaxed text-paper/70">
            Between sizes, extra tall, or just particular about fit? Choose
            “Custom” on any tee and enter your chest, length, shoulder and
            sleeve. We cut and stitch it to your numbers for{" "}
            {formatPrice(siteConfig.customSizing.fee)} extra.
          </p>
          <ol className="mt-2 grid gap-5 sm:grid-cols-3">
            {[
              { icon: Ruler, t: "Measure", d: "A tee you love, laid flat" },
              { icon: Scissors, t: "Enter", d: "Four simple numbers" },
              {
                icon: PackageCheck,
                t: "Receive",
                d: `In ${siteConfig.shipping.customDays}`,
              },
            ].map(({ icon: Icon, t, d }, i) => (
              <li
                key={t}
                className="flex flex-col gap-2 border-t border-paper/15 pt-4"
              >
                <span className="flex items-center gap-2 text-gold-light">
                  <Icon className="size-4" strokeWidth={1.5} aria-hidden />
                  <span className="text-xs font-bold">0{i + 1}</span>
                </span>
                <span className="font-semibold">{t}</span>
                <span className="text-sm text-paper/60">{d}</span>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex flex-wrap gap-3">
            <ButtonLink href="/shop" variant="light">
              Start shopping
            </ButtonLink>
            <ButtonLink href="/size-guide" variant="outline-light">
              Size guide
            </ButtonLink>
          </div>
        </Reveal>
        <Reveal
          delay={0.15}
          className="mx-auto flex aspect-square w-full max-w-md items-center rounded-full bg-paper p-10 sm:p-14"
        >
          <TeeDiagram className="w-full" />
        </Reveal>
      </div>
    </section>
  );
}

/* ── How ordering works (bank transfer) ────────────────────── */
export function HowToOrder() {
  const steps = [
    {
      icon: ShoppingBag,
      title: "Choose your piece",
      text: "Pick a size — or enter your own measurements — and add to bag.",
    },
    {
      icon: PackageCheck,
      title: "Place your order",
      text: "Enter delivery details. You'll get an order number instantly.",
    },
    {
      icon: Landmark,
      title: "Transfer payment",
      text: "Send the total to our bank / Easypaisa / JazzCash account.",
    },
    {
      icon: MessageCircle,
      title: "Share & relax",
      text: "WhatsApp us the screenshot. We confirm and dispatch.",
    },
  ];
  return (
    <section className="container-page py-20 sm:py-28">
      <Reveal>
        <SectionHeading
          align="center"
          eyebrow="Simple & secure"
          title="How ordering works"
          description="No card details, no payment gateways. You pay us directly — and we never ask for your PIN, password or OTP."
        />
      </Reveal>
      <Stagger className="mt-14 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ icon: Icon, title, text }, i) => (
          <StaggerItem
            key={title}
            className="flex h-full flex-col gap-4 bg-paper p-8"
          >
            <div className="flex items-center justify-between">
              <Icon
                className="size-6 text-gold"
                strokeWidth={1.25}
                aria-hidden
              />
              <span className="font-display text-4xl text-line">0{i + 1}</span>
            </div>
            <h3 className="text-sm font-bold tracking-[0.14em] uppercase">
              {title}
            </h3>
            <p className="text-sm leading-relaxed text-muted">{text}</p>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

/* ── Assurance strip ───────────────────────────────────────── */
export function AssuranceStrip() {
  const items = [
    {
      icon: Truck,
      title: "Nationwide delivery",
      text: `Free over ${formatPrice(siteConfig.shipping.freeShippingThreshold)}`,
    },
    { icon: Scissors, title: "Made to measure", text: "On every tee" },
    { icon: Landmark, title: "Direct bank transfer", text: "No card needed" },
    { icon: ShieldCheck, title: "7-day exchange", text: "On standard sizes" },
  ];
  return (
    <section className="border-y border-line bg-bone">
      <ul className="container-page grid grid-cols-2 gap-8 py-10 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-4">
            <Icon
              className="size-6 shrink-0 text-gold"
              strokeWidth={1.25}
              aria-hidden
            />
            <div>
              <p className="text-xs font-bold tracking-[0.14em] uppercase">
                {title}
              </p>
              <p className="text-xs text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── Closing CTA ───────────────────────────────────────────── */
export function ClosingCta({ image }: { image: ProductImageType }) {
  return (
    <section className="relative overflow-hidden bg-ink text-paper">
      <div className="absolute inset-0 opacity-40">
        <ProductImage image={image} sizes="100vw" />
      </div>
      <div
        className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent"
        aria-hidden
      />
      <div className="relative container-page flex min-h-[520px] flex-col justify-center gap-6 py-20">
        <Ornament className="max-w-48 text-gold-light" />
        <h2 className="max-w-xl font-display text-5xl leading-[1.02] font-medium sm:text-7xl">
          Wear the <span className="italic text-gold-light">heritage.</span>
        </h2>
        <p className="max-w-md text-paper/70">
          Limited quantities per design. When a run is gone, it&apos;s gone.
        </p>
        <div>
          <ButtonLink href="/shop" variant="light" size="lg">
            Shop now
          </ButtonLink>
        </div>
        <Link
          href="/contact"
          className="mt-2 w-fit text-xs tracking-[0.2em] text-paper/60 uppercase underline-offset-4 hover:text-paper hover:underline"
        >
          Questions? Talk to us on WhatsApp
        </Link>
      </div>
    </section>
  );
}
