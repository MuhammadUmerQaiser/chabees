import { getProductBySlug, getProducts } from "@/services/catalog";
import { Hero } from "@/components/home/hero";
import {
  AssuranceStrip,
  ClosingCta,
  CraftSection,
  HowToOrder,
  MadeToMeasure,
  ProductsSection,
  Spotlight,
} from "@/components/home/home-sections";
import { imageManifest } from "@/data/generated/image-manifest";

export default async function HomePage() {
  const [products, signature] = await Promise.all([
    getProducts(),
    getProductBySlug("bagh-e-bahar-tee"),
  ]);
  const bySlug = (slug: string) => products.find((p) => p.slug === slug)!;

  const heroImages = [
    bySlug("bulbul-vine-tee"),
    bySlug("sarv-jaali-tee"),
    bySlug("mehrab-lotus-tee"),
  ].map((p) => p.images[0]);
  const newest = [...products]
    .sort((a, b) => b.releasedAt.localeCompare(a.releasedAt))
    .slice(0, 4);

  const craft = [
    {
      ...imageManifest["bagh/detail-back"],
      alt: "Pavilion and cypress embroidery close-up",
    },
    {
      ...imageManifest["bulbul/detail-chest"],
      alt: "Bulbul bird embroidery close-up",
    },
    {
      ...imageManifest["mehrab/detail-chest"],
      alt: "Mehrab arch and lotus embroidery close-up",
    },
    {
      ...imageManifest["sarv/detail-sleeve"],
      alt: "Jaali sleeve band embroidery close-up",
    },
  ];

  return (
    <>
      <Hero images={heroImages} />
      <ProductsSection
        eyebrow="Just landed"
        title="New arrivals"
        products={newest}
      />
      {signature && <Spotlight product={signature} />}
      <CraftSection details={craft} />
      <MadeToMeasure />
      <HowToOrder />
      <AssuranceStrip />
      <ClosingCta image={{ ...imageManifest["noor/front"], alt: "" }} />
    </>
  );
}
