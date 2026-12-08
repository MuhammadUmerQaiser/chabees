import { z } from "zod";
import { safeText } from "@/lib/validation";
import { ATTRIBUTE_KINDS, SIZES } from "@/types";

/**
 * Admin-side validation. Used for the admin forms AND for the persisted
 * admin store (localStorage can be edited by hand). A backend must run the
 * same checks server-side.
 */

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX = /^#[0-9a-fA-F]{6}$/;
// Local catalogue images, or a resized upload stored inline (static mode).
const IMAGE_SRC = /^(\/images\/[\w\-/.]+|data:image\/(?:jpeg|webp|png);base64,[A-Za-z0-9+/=]+)$/;

export const MAX_UPLOAD_CHARS = 700_000;

const price = (label: string) =>
  z.coerce
    .number({ error: `${label} is required` })
    .int(`${label} must be a whole number`)
    .min(100, `${label} must be at least Rs 100`)
    .max(1_000_000, `${label} looks too high`);

export const attributeValueSchema = safeText(60).min(
  2,
  "Must be at least 2 characters",
);

export const productImageSchema = z.object({
  src: z.string().max(MAX_UPLOAD_CHARS).regex(IMAGE_SRC, "Unsupported image"),
  width: z.number().int().min(1).max(10_000),
  height: z.number().int().min(1).max(10_000),
  blurDataURL: z.string().max(2000).startsWith("data:image/").optional(),
  alt: safeText(160),
});

export const stockSchema = z.object(
  Object.fromEntries(
    SIZES.map((s) => [
      s,
      z.coerce
        .number()
        .int("Whole numbers only")
        .min(0, "Can't be negative")
        .max(9999),
    ]),
  ) as Record<(typeof SIZES)[number], z.ZodCoercedNumber<unknown>>,
);

export const productFormSchema = z
  .object({
    name: safeText(80).min(2, "Name is required"),
    slug: z
      .string()
      .trim()
      .max(80)
      .regex(SLUG, "Lowercase letters, numbers and dashes only"),
    tagline: safeText(120),
    description: safeText(2000).min(10, "Write at least a short description"),
    price: price("Price"),
    compareAtPrice: z
      .union([z.literal(""), price("Compare-at price")])
      .optional()
      .transform((v) => (v === "" || v === undefined ? undefined : v)),
    categoryId: z.string().min(1, "Choose a category").max(64),
    colorName: safeText(40).min(2, "Colour name is required"),
    colorHex: z.string().regex(HEX, "Use a hex colour like #EFE8DA"),
    fit: attributeValueSchema,
    fabric: attributeValueSchema,
    embroidery: attributeValueSchema,
    gsm: z.coerce
      .number()
      .int()
      .min(100, "GSM is usually 140–320")
      .max(500, "GSM is usually 140–320"),
    images: z
      .array(productImageSchema)
      .min(1, "Add at least one photo")
      .max(8, "Up to 8 photos"),
    stock: stockSchema,
    allowCustomSize: z.boolean(),
    badges: z.array(z.enum(["new", "bestseller", "limited"])).max(3),
    status: z.enum(["active", "draft"]),
  })
  .refine(
    (v) => v.compareAtPrice === undefined || v.compareAtPrice > v.price,
    {
      path: ["compareAtPrice"],
      message: "Must be higher than the price (it's the 'was' price)",
    },
  );

export type ProductFormValues = z.output<typeof productFormSchema>;

export const categorySchema = z.object({
  name: safeText(60).min(2, "Name is required"),
  slug: z
    .string()
    .trim()
    .max(60)
    .regex(SLUG, "Lowercase letters, numbers and dashes only"),
  description: safeText(240)
    .optional()
    .transform((v) => (v ? v : undefined)),
});

const isoDate = z.string().max(40);

export const persistedAdminSchema = z.object({
  products: z.array(z.unknown()).max(500),
  categories: z
    .array(
      categorySchema.extend({ id: z.string().min(1).max(64) }),
    )
    .max(100),
  attributes: z.object(
    Object.fromEntries(
      ATTRIBUTE_KINDS.map((k) => [k, z.array(attributeValueSchema).max(200)]),
    ) as Record<(typeof ATTRIBUTE_KINDS)[number], z.ZodArray<typeof attributeValueSchema>>,
  ),
  lowStockThreshold: z.number().int().min(0).max(999),
});

export const storedProductSchema = z.object({
  id: z.string().min(1).max(64),
  slug: z.string().max(80).regex(SLUG),
  name: safeText(80),
  tagline: safeText(120),
  description: safeText(2000),
  price: z.number().int().min(0).max(1_000_000),
  compareAtPrice: z.number().int().min(0).max(1_000_000).optional(),
  categoryId: z.string().max(64),
  color: z.object({ name: safeText(40), hex: z.string().regex(HEX) }),
  fit: safeText(60),
  fabric: safeText(60),
  embroidery: safeText(60),
  gsm: z.number().int().min(0).max(1000),
  images: z.array(productImageSchema).max(8),
  stock: stockSchema,
  allowCustomSize: z.boolean(),
  badges: z.array(z.enum(["new", "bestseller", "limited"])).max(3),
  status: z.enum(["active", "draft"]),
  createdAt: isoDate,
  updatedAt: isoDate,
});
