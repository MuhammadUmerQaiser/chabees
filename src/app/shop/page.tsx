import type { Metadata } from "next";
import { Suspense } from "react";
import { getProducts } from "@/services/catalog";
import { PageHeader } from "@/components/ui/misc";
import { ShopFallback, ShopView } from "@/components/shop/shop-view";

export const metadata: Metadata = {
  title: "Shop T-shirts",
  description:
    "Shop hand-embroidered oversized tees with Mughal-inspired motifs. Standard sizes XS–XXL or made to measure.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <>
      <PageHeader
        eyebrow="Collection 01"
        title="The T-shirts"
        description="Heavyweight cotton, oversized silhouettes, hand-finished embroidery. Every piece available in standard sizes or made to your measurements."
      />
      {/* useSearchParams needs a Suspense boundary; the fallback is the full grid. */}
      <Suspense fallback={<ShopFallback products={products} />}>
        <ShopView products={products} />
      </Suspense>
    </>
  );
}
