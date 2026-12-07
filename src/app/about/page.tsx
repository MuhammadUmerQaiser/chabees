import type { Metadata } from "next";
import { imageManifest } from "@/data/generated/image-manifest";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { Ornament } from "@/components/ui/misc";
import { ProductImage } from "@/components/product/product-image";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "CHABEES brings the motifs of Mughal gardens and miniature painting to modern, oversized streetwear — hand-embroidered in Pakistan.",
  alternates: { canonical: "/about" },
};

const pillars = [
  {
    title: "Rooted in heritage",
    text: "Mehrab arches, jaali screens, cypress trees and the bulbul — every motif is drawn from Mughal architecture, gardens and miniature art.",
  },
  {
    title: "Finished by hand",
    text: "Embroidery is placed, stitched and checked by skilled artisans. Small variations are the signature of handwork, not flaws.",
  },
  {
    title: "Made for you",
    text: "Standard sizes for everyday ease, and made-to-measure on every tee — because fit is personal.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="container-page grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
        <Reveal className="flex flex-col gap-6">
          <p className="eyebrow text-gold">Our story</p>
          <h1 className="font-display text-5xl leading-[1.02] font-medium sm:text-7xl">
            Old-world craft, <span className="italic">new-world fit.</span>
          </h1>
          <p className="max-w-lg leading-relaxed text-ink-soft">
            CHABEES began with a simple idea: the embroidery we grew up admiring
            on wedding wear and heirlooms deserved a place in everyday clothing.
            So we took the motifs of Mughal gardens — pavilions, cypress trees,
            lotus blooms and nightingales — and placed them on heavyweight,
            oversized tees made to be worn, washed and lived in.
          </p>
          <p className="max-w-lg leading-relaxed text-ink-soft">
            Every piece is designed in-house and finished by hand in Pakistan,
            in small runs. When a design is gone, it&apos;s gone.
          </p>
        </Reveal>
        <Reveal delay={0.1} className="relative aspect-[4/5]">
          <ProductImage
            image={{
              ...imageManifest["mehrab/front"],
              alt: "Model wearing a CHABEES Mehrab Lotus tee",
            }}
            sizes="(min-width: 1024px) 50vw, 100vw"
            preload
          />
        </Reveal>
      </section>

      <section className="bg-ink py-20 text-paper sm:py-28">
        <div className="container-page">
          <Ornament className="mx-auto max-w-sm text-gold-light" />
          <div className="mt-14 grid gap-12 md:grid-cols-3">
            {pillars.map((p, i) => (
              <Reveal
                key={p.title}
                delay={i * 0.08}
                className="flex flex-col gap-4 text-center"
              >
                <span className="font-display text-5xl text-gold-light">
                  0{i + 1}
                </span>
                <h2 className="eyebrow">{p.title}</h2>
                <p className="text-sm leading-relaxed text-paper/70">
                  {p.text}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page grid gap-4 py-20 sm:grid-cols-3">
        {(
          [
            "bagh/detail-chest",
            "noor/detail-chest",
            "bulbul/detail-sleeve",
          ] as const
        ).map((key, i) => (
          <Reveal key={key} delay={i * 0.06} className="relative aspect-square">
            <ProductImage
              image={{ ...imageManifest[key], alt: "Embroidery detail" }}
              sizes="(min-width: 640px) 33vw, 100vw"
            />
          </Reveal>
        ))}
        <div className="mt-10 flex justify-center sm:col-span-3">
          <ButtonLink href="/shop" size="lg">
            Shop the collection
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
