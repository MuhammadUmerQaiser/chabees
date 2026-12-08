import type { Product, ProductImage } from "@/types";
import { imageManifest, type ImageKey } from "@/data/generated/image-manifest";

/** Build a ProductImage from the generated manifest. */
function img(key: ImageKey, alt: string): ProductImage {
  return { ...imageManifest[key], alt };
}

const COMMON_CARE = [
  "Hand wash cold or machine wash on delicate, inside out",
  "Do not bleach or tumble dry",
  "Iron on reverse — never directly on the embroidery",
  "Dry flat in shade to protect the threadwork",
];

const COMMON_FEATURES = [
  "Relaxed oversized fit with dropped shoulders",
  "Heavyweight 100% combed cotton",
  "Ribbed crew neck that holds its shape",
  "Hand-finished embroidery",
];

/**
 * Static catalogue. Later this is replaced by an API call inside
 * src/services/catalog.ts — nothing else needs to change.
 */
export const products: Product[] = [
  {
    id: "chb-001",
    slug: "bagh-e-bahar-tee",
    name: "Bagh-e-Bahar Tee",
    tagline: "Ivory · Garden pavilion back embroidery",
    description:
      "A Mughal garden in thread. The back carries a full pavilion framed by cypress trees, a still pool and flowering vines, while a single blossom sits quietly on the chest. Sleeve hems are finished with a continuous floral border — a statement piece that still feels effortless.",
    price: 5990,
    color: { name: "Ivory", hex: "#EFE8DA" },
    category: "t-shirts",
    fit: "Oversized",
    fabric: "100% combed cotton, enzyme washed",
    embroidery: "Hand-guided machine embroidery",
    gsm: 240,
    features: [...COMMON_FEATURES, "Large back embroidery + chest motif"],
    care: COMMON_CARE,
    images: [
      img(
        "bagh/back",
        "Bagh-e-Bahar Tee — back view with garden pavilion embroidery",
      ),
      img("bagh/front", "Bagh-e-Bahar Tee — front view with chest motif"),
    ],
    details: [
      img(
        "bagh/detail-back",
        "Close-up of the pavilion and cypress embroidery",
      ),
      img("bagh/detail-chest", "Close-up of the floral chest motif"),
      img("bagh/detail-sleeve", "Close-up of the floral sleeve border"),
    ],
    soldOutSizes: [],
    allowCustomSize: true,
    badges: ["bestseller"],
    releasedAt: "2026-11-01",
  },
  {
    id: "chb-002",
    slug: "sarv-jaali-tee",
    name: "Sarv Jaali Tee",
    tagline: "Bottle Green · Cypress & jaali window",
    description:
      "Twin cypress trees — the 'sarv', a symbol of eternity — rise beside a latticed jaali window in gold zari-tone thread. Set against deep bottle green with matching jaali sleeve bands, it's our richest colourway yet.",
    price: 5490,
    compareAtPrice: 6290,
    color: { name: "Bottle Green", hex: "#1F3A2C" },
    category: "t-shirts",
    fit: "Oversized",
    fabric: "100% combed cotton, garment dyed",
    embroidery: "Hand-guided machine embroidery",
    gsm: 240,
    features: [...COMMON_FEATURES, "Asymmetric chest embroidery"],
    care: COMMON_CARE,
    images: [
      img("sarv/front", "Sarv Jaali Tee in bottle green on a hanger"),
      img(
        "sarv/detail-chest",
        "Close-up of the cypress and jaali window embroidery",
      ),
    ],
    details: [img("sarv/detail-sleeve", "Close-up of the jaali sleeve band")],
    soldOutSizes: ["XS"],
    allowCustomSize: true,
    badges: ["limited"],
    releasedAt: "2026-11-20",
  },
  {
    id: "chb-003",
    slug: "bulbul-vine-tee",
    name: "Bulbul Vine Tee",
    tagline: "Sand · Nightingale on a flowering vine",
    description:
      "A bulbul rests on a climbing vine beneath a slender mehrab outline — a quiet nod to miniature painting. Fine gold linework, deep rose blossoms and a matching sleeve border make this the most delicate piece in the collection.",
    price: 5490,
    color: { name: "Sand", hex: "#E6D9C2" },
    category: "t-shirts",
    fit: "Relaxed",
    fabric: "100% combed cotton, textured knit",
    embroidery: "Hand-guided machine embroidery",
    gsm: 220,
    features: [
      ...COMMON_FEATURES.slice(1),
      "Relaxed fit — slightly roomier than regular",
      "Fine-line gold embroidery",
    ],
    care: COMMON_CARE,
    images: [
      img("bulbul/front", "Model wearing the Bulbul Vine Tee"),
      img(
        "bulbul/detail-chest",
        "Close-up of the bulbul bird and vine embroidery",
      ),
    ],
    details: [
      img("bulbul/detail-sleeve", "Close-up of the floral sleeve border"),
    ],
    soldOutSizes: [],
    allowCustomSize: true,
    badges: ["new"],
    releasedAt: "2026-12-01",
  },
  {
    id: "chb-004",
    slug: "mehrab-lotus-tee",
    name: "Mehrab Lotus Tee",
    tagline: "Ivory · Double arch with lotus",
    description:
      "Two nested mehrab arches frame a blooming lotus, embroidered front and centre with raised gold threadwork. Vines trail along both shoulders and sleeve hems for a balanced, ceremonial look that dresses up as easily as it dresses down.",
    price: 5790,
    color: { name: "Ivory", hex: "#EFE8DA" },
    category: "t-shirts",
    fit: "Relaxed",
    fabric: "100% combed cotton, textured knit",
    embroidery: "Hand-guided machine embroidery",
    gsm: 230,
    features: [
      ...COMMON_FEATURES.slice(1),
      "Relaxed fit",
      "Shoulder + sleeve vine embroidery",
    ],
    care: COMMON_CARE,
    images: [
      img("mehrab/front", "Model wearing the Mehrab Lotus Tee"),
      img(
        "mehrab/detail-chest",
        "Close-up of the double arch and lotus embroidery",
      ),
    ],
    details: [
      img("mehrab/detail-shoulder", "Close-up of the shoulder vine embroidery"),
      img("mehrab/detail-sleeve", "Close-up of the lotus sleeve border"),
    ],
    soldOutSizes: ["XXL"],
    allowCustomSize: true,
    badges: ["bestseller"],
    releasedAt: "2026-11-10",
  },
  {
    id: "chb-005",
    slug: "noor-tilla-tee",
    name: "Noor Tilla Tee",
    tagline: "Bone · Tone-on-tone tilla work",
    description:
      "Our most understated piece. A single arch and lotus pendant in soft gold tilla thread, with a scalloped border at the sleeves. Minimal enough for every day, detailed enough to be noticed up close.",
    price: 4990,
    color: { name: "Bone", hex: "#F1ECE2" },
    category: "t-shirts",
    fit: "Relaxed",
    fabric: "100% combed cotton, ribbed texture",
    embroidery: "Tone-on-tone tilla",
    gsm: 220,
    features: [
      ...COMMON_FEATURES.slice(1),
      "Relaxed fit",
      "Tone-on-tone tilla embroidery",
    ],
    care: COMMON_CARE,
    images: [
      img("noor/front", "Model wearing the Noor Tilla Tee"),
      img("noor/detail-chest", "Close-up of the tone-on-tone arch embroidery"),
    ],
    details: [
      img("noor/detail-sleeve", "Close-up of the scalloped sleeve border"),
    ],
    soldOutSizes: [],
    allowCustomSize: true,
    badges: ["new"],
    releasedAt: "2026-12-05",
  },
];
