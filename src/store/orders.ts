"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { z } from "zod";
import { sizeSelectionSchema } from "@/lib/validation";
import type { Order } from "@/types";

const MAX_ORDERS = 25;

interface OrdersState {
  orders: Order[];
  addOrder: (order: Order) => void;
  markPaymentSent: (id: string) => void;
}

const money = z.number().int().min(0).max(10_000_000);
const text = (max: number) => z.string().max(max);

const orderSchema = z.object({
  id: text(40),
  createdAt: text(40),
  status: z.enum(["awaiting_payment", "payment_sent", "confirmed", "shipped"]),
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
});

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      orders: [],
      addOrder: (order) =>
        set((s) => ({ orders: [order, ...s.orders].slice(0, MAX_ORDERS) })),
      markPaymentSent: (id) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === id && o.status === "awaiting_payment"
              ? { ...o, status: "payment_sent" }
              : o,
          ),
        })),
    }),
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
