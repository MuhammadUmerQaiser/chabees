import type { BankAccount } from "@/types";

/**
 * Single source of truth for brand, contact, payment and shipping settings.
 *
 * ⚠️  Values marked TODO are placeholders — replace them with real details
 *     before going live.
 */
export const siteConfig = {
  name: "CHABEES",
  shortName: "Chabees",
  tagline: "Heritage, hand-embroidered.",
  description:
    "CHABEES — premium oversized tees embroidered with Mughal-inspired motifs. Crafted in Pakistan. Standard and made-to-measure sizing, delivered nationwide.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://chabees.com", // TODO: real domain
  locale: "en_PK",
  currency: "PKR",

  contact: {
    email: "hello@chabees.com", // TODO
    /** International format, digits only — used for wa.me links. */
    whatsapp: "923000000000", // TODO
    whatsappDisplay: "+92 300 0000000", // TODO
    hours: "Mon – Sat, 11am – 8pm PKT",
    city: "Lahore, Pakistan",
  },

  social: {
    instagram: "https://instagram.com/chabees", // TODO
    tiktok: "https://tiktok.com/@chabees", // TODO
    facebook: "https://facebook.com/chabees", // TODO
  },

  payment: {
    /** Orders are reserved for this long while awaiting the transfer. */
    holdHours: 48,
    accounts: [
      {
        label: "Bank Transfer",
        bankName: "Meezan Bank", // TODO
        accountTitle: "CHABEES", // TODO
        accountNumber: "0000 0000 0000 00", // TODO
        iban: "PK00 MEZN 0000 0000 0000 0000", // TODO
      },
      {
        label: "Easypaisa / JazzCash",
        bankName: "Easypaisa", // TODO
        accountTitle: "CHABEES", // TODO
        accountNumber: "0300 0000000", // TODO
      },
    ] satisfies BankAccount[],
  },

  shipping: {
    flatRate: 250,
    freeShippingThreshold: 8000,
    standardDays: "3–5 working days",
    customDays: "7–10 working days",
  },

  customSizing: {
    fee: 500,
  },

  announcements: [
    "Free nationwide delivery on orders above Rs 8,000",
    "Made-to-measure sizing on every tee",
    "Pay by direct bank transfer — no card needed",
    "Hand-finished embroidery · Crafted in Pakistan",
  ],
} as const;

export type SiteConfig = typeof siteConfig;
