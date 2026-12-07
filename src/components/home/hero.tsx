"use client";

import { m } from "motion/react";
import type { ProductImage as ProductImageType } from "@/types";
import { ButtonLink } from "@/components/ui/button";
import { ProductImage } from "@/components/product/product-image";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero({ images }: { images: ProductImageType[] }) {
  return (
    <section
      aria-label="Introduction"
      className="relative h-[100svh] min-h-[620px] overflow-hidden bg-ink text-paper"
    >
      <div className="absolute inset-0 grid grid-cols-1 md:grid-cols-3">
        {images.slice(0, 3).map((img, i) => (
          <m.div
            key={img.src}
            className={cn(
              "relative h-full overflow-hidden",
              i > 0 && "hidden md:block",
            )}
            // Scale only (no opacity) so the LCP image is visible before JS loads.
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.6, delay: 0.15 * i, ease: EASE }}
          >
            <ProductImage
              image={img}
              sizes="(min-width: 768px) 34vw, 100vw"
              preload={i === 0}
              quality={90}
              imgClassName="object-[50%_20%]"
            />
          </m.div>
        ))}
      </div>

      {/* Legibility gradients */}
      <div className="absolute inset-0 bg-ink/30" aria-hidden />
      <div
        className="absolute inset-0 bg-gradient-to-b from-ink/60 via-transparent to-ink/90"
        aria-hidden
      />
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_75%,rgb(11_11_11/0.55),transparent_60%)]"
        aria-hidden
      />

      <div className="relative container-page flex h-full flex-col items-center justify-end pb-16 text-center sm:pb-24">
        <m.p
          className="eyebrow text-gold-light"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
        >
          Collection 01 · Hand-embroidered
        </m.p>
        <h1 className="mt-5 font-display text-[clamp(3rem,9vw,7.5rem)] leading-[0.92] font-medium tracking-tight">
          {["Heritage,", "hand-embroidered."].map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.08em]">
              <m.span
                className={cn("block", i === 1 && "italic")}
                initial={{ y: "105%" }}
                animate={{ y: 0 }}
                transition={{
                  duration: 1.1,
                  delay: 0.6 + i * 0.12,
                  ease: EASE,
                }}
              >
                {line}
              </m.span>
            </span>
          ))}
        </h1>
        <m.p
          className="mt-6 max-w-md text-sm leading-relaxed text-paper/80 sm:text-base"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.1 }}
        >
          Mughal garden motifs in gold thread, on heavyweight oversized tees.
          Standard or made to your measurements.
        </m.p>
        <m.div
          className="mt-9 flex flex-col gap-3 sm:flex-row"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.25, ease: EASE }}
        >
          <ButtonLink href="/shop" variant="light" size="lg">
            Shop the collection
          </ButtonLink>
          <ButtonLink href="/size-guide" variant="outline-light" size="lg">
            Made to measure
          </ButtonLink>
        </m.div>
      </div>
    </section>
  );
}
