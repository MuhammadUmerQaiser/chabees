"use client";

import { useState, type FormEvent } from "react";
import { Phone, Trash2 } from "lucide-react";
import { z } from "zod";
import { safeText, normalizePhone } from "@/lib/validation";
import { describeMeasurements, describeSelection } from "@/lib/sizing";
import { formatDateTime, formatPrice } from "@/lib/utils";
import { useOrdersStore } from "@/store/orders";
import { useUIStore } from "@/store/ui";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/types";
import { Button, ExternalButtonLink } from "@/components/ui/button";
import { Drawer } from "@/components/ui/dialog";
import { InputField, TextareaField } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { TotalsList } from "@/components/cart/order-summary";
import { orderStatusMeta } from "@/components/checkout/order-status";

const shipmentSchema = z.object({
  courier: safeText(60).min(2, "Courier name is required"),
  trackingNumber: safeText(60).min(3, "Tracking number is required"),
});

/** "03001234567" → "923001234567" for wa.me links. */
const toWhatsApp = (phone: string) =>
  normalizePhone(phone).replace(/^0/, "92");

export function OrderDrawer({
  order,
  onClose,
}: {
  order: Order | undefined;
  onClose: () => void;
}) {
  return (
    <Drawer
      open={Boolean(order)}
      onClose={onClose}
      title={order ? `Order ${order.id}` : "Order"}
      className="sm:w-[560px]"
    >
      {/* key: reset form state when switching orders */}
      {order && <OrderDetails key={order.id} order={order} onClose={onClose} />}
    </Drawer>
  );
}

function OrderDetails({ order, onClose }: { order: Order; onClose: () => void }) {
  const setStatus = useOrdersStore((s) => s.setStatus);
  const setShipment = useOrdersStore((s) => s.setShipment);
  const setAdminNote = useOrdersStore((s) => s.setAdminNote);
  const removeOrder = useOrdersStore((s) => s.removeOrder);
  const toast = useUIStore((s) => s.toast);
  const [shipErrors, setShipErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState(order.adminNote ?? "");
  const c = order.customer;

  function onShipment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = shipmentSchema.safeParse(
      Object.fromEntries(new FormData(e.currentTarget)),
    );
    if (!parsed.success) {
      setShipErrors(
        Object.fromEntries(
          parsed.error.issues.map((i) => [String(i.path[0]), i.message]),
        ),
      );
      return;
    }
    setShipErrors({});
    setShipment(order.id, parsed.data);
    if (["awaiting_payment", "payment_sent", "confirmed", "processing"].includes(order.status)) {
      setStatus(order.id, "shipped");
    }
    toast("Shipment saved — order marked as shipped", { tone: "success" });
  }

  function onDelete() {
    if (!window.confirm(`Delete order ${order.id}? This can't be undone.`)) return;
    removeOrder(order.id);
    onClose();
    toast("Order deleted");
  }

  return (
    <div className="flex flex-col gap-8 px-5 py-6 sm:px-6">
      <section className="flex flex-col gap-3">
        <Select
          label="Status"
          value={order.status}
          options={ORDER_STATUSES.map((s) => ({
            value: s,
            label: orderStatusMeta[s].label,
          }))}
          onChange={(v) => {
            const next = v as OrderStatus;
            if (next === order.status) return;
            setStatus(order.id, next);
            toast(`Status: ${orderStatusMeta[next].label}`, { tone: "success" });
          }}
          hint={orderStatusMeta[order.status].description}
        />
        <p className="text-xs text-muted">
          Placed {formatDateTime(order.createdAt)}
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="eyebrow">Customer</h3>
        <address className="text-sm leading-relaxed not-italic">
          <strong className="font-semibold">{c.fullName}</strong>
          <br />
          {c.address}
          <br />
          {c.city} {c.postalCode}
          <br />
          {c.phone}
          {c.email && (
            <>
              <br />
              {c.email}
            </>
          )}
        </address>
        {c.notes && (
          <p className="bg-bone p-3 text-sm">
            <span className="font-semibold">Customer note:</span> {c.notes}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <ExternalButtonLink
            href={`https://wa.me/${toWhatsApp(c.phone)}?text=${encodeURIComponent(`Assalam o Alaikum ${c.fullName.split(" ")[0]}! About your CHABEES order ${order.id}: `)}`}
            size="sm"
            variant="outline"
          >
            <WhatsAppIcon className="size-3.5" /> WhatsApp
          </ExternalButtonLink>
          <a
            href={`tel:${normalizePhone(c.phone)}`}
            className="inline-flex h-9 items-center gap-2 border border-ink px-4 text-[0.65rem] font-semibold tracking-[0.18em] uppercase transition-colors hover:bg-ink hover:text-paper"
          >
            <Phone className="size-3.5" aria-hidden /> Call
          </a>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="eyebrow">Items</h3>
        <ul className="flex flex-col divide-y divide-line border-y border-line">
          {order.lines.map((l, i) => (
            <li key={i} className="flex justify-between gap-4 py-3 text-sm">
              <div className="min-w-0">
                <p className="font-semibold">
                  {l.name} <span className="font-normal text-muted">× {l.quantity}</span>
                </p>
                <p className="text-xs text-muted">
                  {l.color} · {describeSelection(l.selection)}
                </p>
                {l.selection.kind === "custom" && (
                  <p className="mt-1 text-xs text-gold-dark">
                    {describeMeasurements(l.selection.measurements)}
                    {l.selection.measurements.note &&
                      ` — “${l.selection.measurements.note}”`}
                  </p>
                )}
              </div>
              <p className="shrink-0 tabular-nums">
                {formatPrice(l.unitPrice * l.quantity)}
              </p>
            </li>
          ))}
        </ul>
        <TotalsList totals={order} />
      </section>

      <form onSubmit={onShipment} noValidate className="flex flex-col gap-4">
        <h3 className="eyebrow">Shipment</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="Courier"
            name="courier"
            placeholder="TCS, Leopards, M&P…"
            defaultValue={order.shipment?.courier}
            error={shipErrors.courier}
          />
          <InputField
            label="Tracking number"
            name="trackingNumber"
            defaultValue={order.shipment?.trackingNumber}
            error={shipErrors.trackingNumber}
          />
        </div>
        <Button type="submit" variant="outline" size="sm" className="self-start">
          Save shipment
        </Button>
      </form>

      <section className="flex flex-col gap-3">
        <TextareaField
          label="Private note"
          optional
          maxLength={500}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          hint="Only visible here — never shown to the customer."
        />
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          disabled={note === (order.adminNote ?? "")}
          onClick={() => {
            const parsed = safeText(500).safeParse(note);
            if (!parsed.success) {
              toast(parsed.error.issues[0]?.message ?? "Invalid note", { tone: "error" });
              return;
            }
            setAdminNote(order.id, parsed.data);
            toast("Note saved", { tone: "success" });
          }}
        >
          Save note
        </Button>
      </section>

      {order.history && order.history.length > 0 && (
        <section className="flex flex-col gap-3">
          <h3 className="eyebrow">History</h3>
          <ol className="flex flex-col gap-2 text-sm">
            {[...order.history].reverse().map((e, i) => (
              <li key={i} className="flex justify-between gap-4">
                <span>{orderStatusMeta[e.status].label}</span>
                <span className="text-xs text-muted">{formatDateTime(e.at)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <Button
        variant="ghost"
        size="sm"
        onClick={onDelete}
        className="self-start text-danger hover:bg-danger/5"
      >
        <Trash2 className="size-3.5" aria-hidden /> Delete order
      </Button>
    </div>
  );
}
