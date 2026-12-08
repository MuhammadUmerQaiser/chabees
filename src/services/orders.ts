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
 * Order tracking lookup by order number — the backend integration point
 * for /track.
 *
 * Static mode: orders only exist in the browser they were placed from, so
 * this searches the local order history.
 *
 * TODO(backend): GET /api/orders/track?id=… — rate-limit it per IP and
 * return only what the tracking page shows (status, history, shipment,
 * items, total). NEVER return the address, phone or email, because
 * anyone with the order number can call it.
 */
export async function trackOrder(orderId: string): Promise<Order | null> {
  return useOrdersStore.getState().orders.find((o) => o.id === orderId) ?? null;
}
