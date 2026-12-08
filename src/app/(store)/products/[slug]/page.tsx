import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  getProductBySlug,
  getProducts,
  getRelatedProducts,
} from "@/services/catalog";
import { jsonLd } from "@/lib/utils";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Badge, badgeLabels } from "@/components/ui/badge";
import { Price } from "@/components/ui/price";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/product/product-card";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductImage } from "@/components/product/product-image";
import { ProductPurchase } from "@/components/product/product-purchase";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const cover = product.images[0];
  return {
    title: `${product.name} — ${product.color.name}`,
    description: product.description.slice(0, 160),
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.name,
      description: product.tagline,
      images: [
        {
          url: cover.src,
          width: cover.width,
          height: cover.height,
          alt: cover.alt,
        },
      ],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product, 4);
  const url = `${siteConfig.url}/products/${product.slug}`;

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description,
      sku: product.id,
      brand: { "@type": "Brand", name: siteConfig.name },
      color: product.color.name,
      material: product.fabric,
      image: product.images.map((i) =>
        new URL(i.src, siteConfig.url).toString(),
      ),
      offers: {
        "@type": "Offer",
        url,
        priceCurrency: "PKR",
        price: product.price,
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: siteConfig.url,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Shop",
          item: `${siteConfig.url}/shop`,
        },
        { "@type": "ListItem", position: 3, name: product.name, item: url },
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }}
      />

      <div className="container-page pt-6">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-xs text-muted">
            <li>
              <Link href="/" className="hover:text-ink">
                Home
              </Link>
            </li>
            <ChevronRight className="size-3" aria-hidden />
            <li>
              <Link href="/shop" className="hover:text-ink">
                Shop
              </Link>
            </li>
            <ChevronRight className="size-3" aria-hidden />
            <li aria-current="page" className="truncate text-ink">
              {product.name}
            </li>
          </ol>
        </nav>
      </div>

      <div className="container-page grid gap-10 pt-6 pb-20 lg:grid-cols-12 lg:gap-14">
        <div className="-mx-4 min-w-0 sm:mx-0 lg:col-span-7">
          <ProductGallery images={product.images} name={product.name} />
        </div>

        <div className="min-w-0 lg:col-span-5">
          <div className="flex flex-col gap-6 lg:sticky lg:top-24">
            <div className="flex flex-col gap-3">
              {product.badges.length > 0 && (
                <div className="flex gap-2">
                  {product.badges.map((b) => (
                    <Badge key={b} tone={b === "limited" ? "gold" : "dark"}>
                      {badgeLabels[b]}
                    </Badge>
                  ))}
                </div>
              )}
              <h1 className="font-display text-4xl leading-tight font-medium sm:text-5xl">
                {product.name}
              </h1>
              <p className="flex items-center gap-2 text-sm text-muted">
                <span
                  aria-hidden
                  className="size-3 rounded-full ring-1 ring-ink/20"
                  style={{ backgroundColor: product.color.hex }}
                />
                {product.tagline}
              </p>
              <Price
                amount={product.price}
                compareAt={product.compareAtPrice}
                size="lg"
                className="mt-1"
              />
              <p className="text-xs text-muted">
                Tax included. Delivery calculated at checkout.
              </p>
            </div>

            <ProductPurchase product={product} />

            <Accordion>
              <AccordionItem title="Description" defaultOpen>
                <p>{product.description}</p>
              </AccordionItem>
              <AccordionItem title="Fabric & fit">
                <ul className="flex flex-col gap-2">
                  <li>
                    <strong>Fabric:</strong> {product.fabric}, {product.gsm} GSM
                  </li>
                  <li>
                    <strong>Embroidery:</strong> {product.embroidery}
                  </li>
                  <li>
                    <strong>Fit:</strong> {product.fit} — size down for a closer
                    fit
                  </li>
                  {product.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <span
                        className="mt-2 size-1 shrink-0 rotate-45 bg-gold"
                        aria-hidden
                      />
                      {f}
                    </li>
                  ))}
                </ul>
              </AccordionItem>
              <AccordionItem title="Care">
                <ul className="flex flex-col gap-2">
                  {product.care.map((c) => (
                    <li key={c} className="flex gap-2">
                      <span
                        className="mt-2 size-1 shrink-0 rotate-45 bg-gold"
                        aria-hidden
                      />
                      {c}
                    </li>
                  ))}
                </ul>
              </AccordionItem>
              <AccordionItem title="Delivery & payment">
                <p>
                  Standard sizes ship in {siteConfig.shipping.standardDays};
                  made-to-measure in {siteConfig.shipping.customDays}, after
                  payment is confirmed. We accept direct bank transfer,
                  Easypaisa and JazzCash — account details are shown after you
                  place your order.{" "}
                  <Link
                    href="/policies/shipping-returns"
                    className="underline decoration-gold underline-offset-4"
                  >
                    Shipping & returns
                  </Link>
                </p>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      {product.details.length > 0 && (
        <section className="bg-bone py-20 sm:py-24">
          <div className="container-page">
            <Reveal>
              <SectionHeading
                eyebrow="Up close"
                title={
                  <>
                    The <span className="italic">craft</span>
                  </>
                }
              />
            </Reveal>
            <div className="mt-10 flex gap-4 overflow-x-auto pb-2 scrollbar-none sm:grid sm:grid-cols-3 sm:overflow-visible">
              {product.details.map((img, i) => (
                <Reveal
                  key={img.src}
                  delay={i * 0.08}
                  className="w-[75vw] shrink-0 sm:w-auto"
                >
                  <figure>
                    <div className="relative aspect-square">
                      <ProductImage
                        image={img}
                        sizes="(min-width: 640px) 33vw, 75vw"
                        quality={90}
                      />
                    </div>
                    <figcaption className="mt-3 text-xs text-muted">
                      {img.alt}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="container-page py-20 sm:py-24">
        <Reveal>
          <SectionHeading
            eyebrow="Complete the set"
            title="You may also like"
          />
        </Reveal>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
