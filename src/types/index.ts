/**
 * Domain types. These mirror what a future backend API should return —
 * keep them stable so swapping the static data source for an API is a
 * change inside src/services only.
 */

export interface ImageAsset {
  src: string;
  width: number;
  height: number;
  /** Tiny base64 placeholder shown while the real image loads. */
  blurDataURL?: string;
}

export interface ProductImage extends ImageAsset {
  alt: string;
}

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export type StandardSize = (typeof SIZES)[number];

export interface CustomMeasurements {
  /** All values in inches. */
  chest: number;
  length: number;
  shoulder: number;
  sleeve: number;
  note?: string;
}

export type SizeSelection =
  | { kind: "standard"; size: StandardSize }
  | { kind: "custom"; measurements: CustomMeasurements };

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  /** Short line shown under the name on cards. */
  tagline: string;
  description: string;
  /** Price in PKR (whole rupees). */
  price: number;
  /** Original price if on sale. */
  compareAtPrice?: number;
  color: ProductColor;
  category: "t-shirts";
  fit: string;
  fabric: string;
  /** Embroidery style / technique, e.g. "Hand tilla". */
  embroidery: string;
  gsm: number;
  features: string[];
  care: string[];
  /** Main gallery images, first is the cover. */
  images: ProductImage[];
  /** Embroidery close-ups shown in the "Craft" section. */
  details: ProductImage[];
  /** Sizes currently out of stock. */
  soldOutSizes: StandardSize[];
  allowCustomSize: boolean;
  badges: ("new" | "bestseller" | "limited")[];
  /** ISO date — used for "Newest" sort. */
  releasedAt: string;
}

export interface CartLine {
  /** Stable key: productId + size selection. */
  key: string;
  productId: string;
  selection: SizeSelection;
  quantity: number;
}

/** A cart line joined with live catalogue data (price is never trusted from storage). */
export interface ResolvedCartLine extends CartLine {
  product: Product;
  unitPrice: number;
  lineTotal: number;
}

export interface CustomerDetails {
  fullName: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  postalCode?: string;
  notes?: string;
}

/** Order lifecycle, in the order it normally happens. */
export const ORDER_STATUSES = [
  "awaiting_payment",
  "payment_sent",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderEvent {
  status: OrderStatus;
  /** ISO date. */
  at: string;
}

export interface ShipmentInfo {
  courier: string;
  trackingNumber: string;
}

export interface OrderLine {
  productId: string;
  slug: string;
  name: string;
  color: string;
  image: string;
  selection: SizeSelection;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  customer: CustomerDetails;
  lines: OrderLine[];
  subtotal: number;
  customSizingFee: number;
  shipping: number;
  total: number;
  /** Status changes, oldest first. Older orders may not have it. */
  history?: OrderEvent[];
  shipment?: ShipmentInfo;
  /** Private note, only shown in the admin panel. */
  adminNote?: string;
}

export interface BankAccount {
  label: string;
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban?: string;
}

/* ───────────────────────── Admin ───────────────────────── */

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export type ProductStatus = "active" | "draft";
export type ProductBadge = Product["badges"][number];

/** Values the admin picks from dropdowns (and can extend on the fly). */
export const ATTRIBUTE_KINDS = ["embroidery", "fabric", "fit"] as const;
export type AttributeKind = (typeof ATTRIBUTE_KINDS)[number];

/** Product as managed in the admin panel (stock per size, draft status). */
export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  categoryId: string;
  color: ProductColor;
  fit: string;
  fabric: string;
  embroidery: string;
  gsm: number;
  images: ProductImage[];
  stock: Record<StandardSize, number>;
  allowCustomSize: boolean;
  badges: ProductBadge[];
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}
