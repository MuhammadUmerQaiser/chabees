import { siteConfig } from "@/config/site";
import { describeMeasurements, describeSelection } from "@/lib/sizing";
import { formatPrice } from "@/lib/utils";
import type { Order } from "@/types";

// No 0/O/1/I to keep IDs easy to read out over the phone.
const ID_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** e.g. "CHB-261208-7KQ4" — date + cryptographically random suffix. */
export function createOrderId(date = new Date()): string {
  const ymd = [date.getFullYear() % 100, date.getMonth() + 1, date.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("");
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const suffix = Array.from(
    bytes,
    (b) => ID_ALPHABET[b % ID_ALPHABET.length],
  ).join("");
  return `CHB-${ymd}-${suffix}`;
}

/** Plain-text order summary sent to the brand on WhatsApp. */
export function buildOrderMessage(order: Order): string {
  const lines = order.lines.map((l, i) => {
    const size =
      l.selection.kind === "standard"
        ? describeSelection(l.selection)
        : `Custom — ${describeMeasurements(l.selection.measurements)}${l.selection.measurements.note ? ` (${l.selection.measurements.note})` : ""}`;
    return `${i + 1}. ${l.name} (${l.color}) — ${size} × ${l.quantity} = ${formatPrice(l.unitPrice * l.quantity)}`;
  });

  const c = order.customer;
  return [
    `Assalam o Alaikum CHABEES! I've placed an order.`,
    ``,
    `*Order:* ${order.id}`,
    ...lines,
    ``,
    `Subtotal: ${formatPrice(order.subtotal)}`,
    ...(order.customSizingFee
      ? [`Custom sizing: ${formatPrice(order.customSizingFee)}`]
      : []),
    `Delivery: ${order.shipping ? formatPrice(order.shipping) : "Free"}`,
    `*Total: ${formatPrice(order.total)}*`,
    ``,
    `*Deliver to:*`,
    c.fullName,
    c.phone,
    `${c.address}, ${c.city}${c.postalCode ? ` ${c.postalCode}` : ""}`,
    ...(c.email ? [c.email] : []),
    ...(c.notes ? [``, `Notes: ${c.notes}`] : []),
    ``,
    `I'll share the payment screenshot here.`,
  ].join("\n");
}

export function whatsappUrl(text: string): string {
  return `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(text)}`;
}
