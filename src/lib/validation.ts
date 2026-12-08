import { z } from "zod";
import { customSizeLimits } from "@/data/size-chart";
import { SIZES } from "@/types";

/**
 * All user input is validated with these schemas — form input AND data
 * re-read from localStorage (which a user can tamper with).
 */

// Strip control characters & angle brackets; keep it plain text.
const SAFE_TEXT = /^[^<>\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]*$/;

export const safeText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer`)
    .regex(SAFE_TEXT, "Please remove special characters like < or >");

const measurement = (key: keyof typeof customSizeLimits, label: string) => {
  const { min, max } = customSizeLimits[key];
  return z.coerce
    .number({ error: `${label} is required` })
    .min(min, `${label} must be between ${min}″ and ${max}″`)
    .max(max, `${label} must be between ${min}″ and ${max}″`)
    .transform((n) => Math.round(n * 2) / 2); // nearest half inch
};

export const customMeasurementsSchema = z.object({
  chest: measurement("chest", "Chest"),
  length: measurement("length", "Length"),
  shoulder: measurement("shoulder", "Shoulder"),
  sleeve: measurement("sleeve", "Sleeve"),
  note: safeText(200).optional(),
});

export const sizeSelectionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("standard"), size: z.enum(SIZES) }),
  z.object({
    kind: z.literal("custom"),
    measurements: customMeasurementsSchema,
  }),
]);

export const cartLineSchema = z.object({
  key: z.string().max(300),
  productId: z.string().max(64),
  selection: sizeSelectionSchema,
  quantity: z.number().int().min(1).max(10),
});

// Pakistani mobile: 03XXXXXXXXX or +923XXXXXXXXX (spaces/dashes allowed)
const PK_PHONE = /^(?:\+92|0092|0)3\d{9}$/;

export const checkoutSchema = z.object({
  fullName: safeText(80).min(3, "Please enter your full name"),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ""))
    .refine(
      (v) => PK_PHONE.test(v),
      "Enter a valid mobile number, e.g. 0300 1234567",
    ),
  email: z
    .union([z.literal(""), z.email("Enter a valid email address").max(120)])
    .optional()
    .transform((v) => (v ? v : undefined)),
  city: safeText(60).min(2, "Please enter your city"),
  address: safeText(250).min(10, "Please enter your full delivery address"),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{0,6}$/, "Postal code should be digits only")
    .optional()
    .transform((v) => (v ? v : undefined)),
  notes: safeText(300)
    .optional()
    .transform((v) => (v ? v : undefined)),
});

/** "+92 300-1234567" / "0092300…" / "0300 1234567" → "03001234567". */
export function normalizePhone(value: string): string {
  const digits = value.replace(/[\s-]/g, "");
  return digits.replace(/^(?:\+92|0092)/, "0");
}

/** Tracking needs only the order number (case-insensitive, spaces ignored). */
export const trackOrderSchema = z.object({
  orderId: z
    .string()
    .transform((v) => v.replace(/\s/g, "").toUpperCase())
    .pipe(
      z
        .string()
        .min(1, "Enter your order number")
        .regex(
          /^CHB-\d{6}-[A-Z0-9]{4}$/,
          "That doesn't look right — it's like CHB-261208-7KQ4",
        ),
    ),
});

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutData = z.output<typeof checkoutSchema>;

/** Flatten zod issues into { field: firstMessage }. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
