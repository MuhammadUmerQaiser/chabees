"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { z } from "zod";
import { sizeSelectionSchema } from "@/lib/validation";
import {
  ORDER_STATUSES,
  type Order,
  type OrderStatus,
  type ShipmentInfo,
} from "@/types";

const MAX_ORDERS = 100;

interface OrdersState {
  orders: Order[];
  addOrder: (order: Order) => void;
  markPaymentSent: (id: string) => void;
  /** Admin actions — static mode: they only change this browser's copy. */
  setStatus: (id: string, status: OrderStatus) => void;
  setShipment: (id: string, shipment: ShipmentInfo | undefined) => void;
  setAdminNote: (id: string, note: string) => void;
  removeOrder: (id: string) => void;
}

const money = z.number().int().min(0).max(10_000_000);
const text = (max: number) => z.string().max(max);
const status = z.enum(ORDER_STATUSES);

const orderSchema = z.object({
  id: text(40),
  createdAt: text(40),
  status,
  customer: z.object({
    fullName: text(80),
    phone: text(20),
    email: text(120).optional(),
    city: text(60),
    address: text(250),
    postalCode: text(10).optional(),
    notes: text(300).optional(),
  }),
  lines: z
    .array(
      z.object({
        productId: text(64),
        slug: text(120),
        name: text(120),
        color: text(60),
        image: text(300).startsWith("/"), // local paths only
        selection: sizeSelectionSchema,
        quantity: z.number().int().min(1).max(10),
        unitPrice: money,
      }),
    )
    .min(1)
    .max(50),
  subtotal: money,
  customSizingFee: money,
  shipping: money,
  total: money,
  history: z
    .array(z.object({ status, at: text(40) }))
    .max(30)
    .optional(),
  shipment: z
    .object({ courier: text(60), trackingNumber: text(60) })
    .optional(),
  adminNote: text(500).optional(),
});

const now = () => new Date().toISOString();

function withStatus(order: Order, next: OrderStatus): Order {
  if (order.status === next) return order;
  const history = order.history ?? [{ status: order.status, at: order.createdAt }];
  return {
    ...order,
    status: next,
    history: [...history, { status: next, at: now() }].slice(-30),
  };
}

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => {
      const update = (id: string, fn: (o: Order) => Order) =>
        set((s) => ({ orders: s.orders.map((o) => (o.id === id ? fn(o) : o)) }));

      return {
        orders: [],
        addOrder: (order) =>
          set((s) => ({
            orders: [
              { ...order, history: [{ status: order.status, at: order.createdAt }] },
              ...s.orders,
            ].slice(0, MAX_ORDERS),
          })),
        markPaymentSent: (id) =>
          update(id, (o) =>
            o.status === "awaiting_payment" ? withStatus(o, "payment_sent") : o,
          ),
        setStatus: (id, next) => update(id, (o) => withStatus(o, next)),
        setShipment: (id, shipment) => update(id, (o) => ({ ...o, shipment })),
        setAdminNote: (id, note) =>
          update(id, (o) => ({ ...o, adminNote: note || undefined })),
        removeOrder: (id) =>
          set((s) => ({ orders: s.orders.filter((o) => o.id !== id) })),
      };
    },
    {
      name: "chabees-orders",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ orders: s.orders }),
      merge: (persisted, current) => {
        const parsed = z
          .object({ orders: z.array(z.unknown()).max(MAX_ORDERS) })
          .safeParse(persisted);
        const orders = parsed.success
          ? parsed.data.orders.flatMap((o) => {
              const r = orderSchema.safeParse(o);
              return r.success ? [r.data as Order] : [];
            })
          : [];
        return { ...current, orders };
      },
    },
  ),
);
