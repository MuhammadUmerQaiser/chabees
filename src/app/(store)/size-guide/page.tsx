import type { Metadata } from "next";
import { Scissors } from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatPrice } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/misc";
import { SizeGuide } from "@/components/size/size-guide";

export const metadata: Metadata = {
  title: "Size guide",
  description:
    "CHABEES size chart in inches and centimetres, how to measure, a size finder, and made-to-measure options.",
  alternates: { canonical: "/size-guide" },
};

export default function SizeGuidePage() {
  return (
    <>
      <PageHeader
        eyebrow="Fit, perfected"
        title="Size guide"
        description="Our tees are cut oversized with dropped shoulders. Use the chart, measure a tee you love, or let us recommend a size."
      />
      <div className="container-page grid max-w-6xl gap-14 py-14 lg:grid-cols-[1fr_340px]">
        <SizeGuide />
        <aside className="flex h-fit flex-col gap-4 bg-ink p-8 text-paper">
          <Scissors
            className="size-6 text-gold-light"
            strokeWidth={1.5}
            aria-hidden
          />
          <h2 className="font-display text-3xl">Between sizes?</h2>
          <p className="text-sm leading-relaxed text-paper/70">
            Choose <strong className="text-paper">Custom</strong> on any product
            and enter your own measurements. We make it to fit you for{" "}
            {formatPrice(siteConfig.customSizing.fee)} extra, delivered in{" "}
            {siteConfig.shipping.customDays}.
          </p>
          <ButtonLink href="/shop" variant="light" className="mt-2">
            Shop & customise
          </ButtonLink>
        </aside>
      </div>
    </>
  );
}
