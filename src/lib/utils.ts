import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes safely (later classes win, conflicts resolved). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const priceFormatter = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

/** 4990 → "Rs 4,990" */
export function formatPrice(amount: number): string {
  return priceFormatter
    .format(amount)
    .replace(/^Rs\s?/, "Rs ")
    .replace(/^₨\s?/, "Rs ");
}

const dateFormatter = new Intl.DateTimeFormat("en-PK", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function formatDateTime(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

export function absoluteUrl(path: string, base: string): string {
  return new URL(path, base).toString();
}

/** Serialise JSON-LD safely for a <script> tag (prevents </script> injection). */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** "Bagh-e-Bahar Tee!" → "bagh-e-bahar-tee" */
export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
