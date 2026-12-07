import { siteConfig } from "@/config/site";

interface PriceableLine {
  unitPrice: number;
  quantity: number;
  isCustom: boolean;
}

export interface Totals {
  subtotal: number;
  customSizingFee: number;
  shipping: number;
  total: number;
  itemCount: number;
  /** Amount still needed for free shipping (0 when already free). */
  remainingForFreeShipping: number;
}

/** Single source of truth for cart/checkout/order totals. */
export function calculateTotals(lines: PriceableLine[]): Totals {
  const { flatRate, freeShippingThreshold } = siteConfig.shipping;
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const customUnits = lines.reduce(
    (sum, l) => sum + (l.isCustom ? l.quantity : 0),
    0,
  );
  const customSizingFee = customUnits * siteConfig.customSizing.fee;
  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);
  const shipping =
    itemCount === 0 || subtotal >= freeShippingThreshold ? 0 : flatRate;

  return {
    subtotal,
    customSizingFee,
    shipping,
    total: subtotal + customSizingFee + shipping,
    itemCount,
    remainingForFreeShipping: Math.max(freeShippingThreshold - subtotal, 0),
  };
}
