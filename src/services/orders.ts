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
