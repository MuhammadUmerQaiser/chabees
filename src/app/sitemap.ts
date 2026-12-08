import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { policies } from "@/data/content";
import { getProducts } from "@/services/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const base = siteConfig.url;
  const staticPages = [
    "",
    "/shop",
    "/size-guide",
    "/about",
    "/contact",
    "/faq",
    "/track",
  ];

  return [
    ...staticPages.map((p) => ({
      url: `${base}${p}`,
      changeFrequency: "weekly" as const,
      priority: p === "" ? 1 : 0.7,
    })),
    ...products.map((p) => ({
      url: `${base}/products/${p.slug}`,
      lastModified: p.releasedAt,
      changeFrequency: "weekly" as const,
      priority: 0.9,
      images: [new URL(p.images[0].src, base).toString()],
    })),
    ...policies.map((p) => ({
      url: `${base}/policies/${p.slug}`,
      lastModified: p.updated,
      priority: 0.3,
    })),
  ];
}
