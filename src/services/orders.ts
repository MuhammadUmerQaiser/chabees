import { normalizePhone } from "@/lib/validation";
import { useOrdersStore } from "@/store/orders";
import type { Order } from "@/types";

/**
 * Order submission — the backend integration point.
 *
 * Today the site is fully static: the order is saved in the customer's
 * browser and the customer sends it to us on WhatsApp from the
 * confirmation page.
 *
 * TODO(backend): POST the order to your API here, e.g.
 *   const res = await fetch("/api/orders", { method: "POST", body: JSON.stringify(order),
 *     headers: { "Content-Type": "application/json" } });
 *   if (!res.ok) throw new Error("Order failed");
 * The server MUST re-validate every field and re-price items from its own
 * catalogue — never trust totals sent by the browser.
 */
export async function submitOrder(order: Order): Promise<void> {
  void order;
}

/**
 * Order tracking lookup — the backend integration point for /track.
 *
 * Static mode: orders only exist in the browser they were placed from, so
 * this searches the local order history. Both the order number AND the
 * phone number must match, so a guessed order number reveals nothing.
 *
 * TODO(backend): GET /api/orders/track?id=…&phone=… (rate-limited) and
 * return the same Order shape.
 */
export async function trackOrder(
  orderId: string,
  phone: string,
): Promise<Order | null> {
  const order = useOrdersStore.getState().orders.find((o) => o.id === orderId);
  if (!order || normalizePhone(order.customer.phone) !== phone) return null;
  return order;
}
