"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAdminHydrated } from "@/hooks/use-admin-hydrated";
import { formatDateTime, formatPrice } from "@/lib/utils";
import { useAdminStore } from "@/store/admin";
import { useOrdersStore } from "@/store/orders";
import { SIZES, type OrderStatus } from "@/types";
import { Skeleton } from "@/components/ui/misc";
import { OrderStatusBadge } from "@/components/checkout/order-status";
import { Panel, StatCard, StaticModeNotice, table } from "./admin-ui";

const PAID: OrderStatus[] = ["confirmed", "processing", "shipped", "delivered"];

export function AdminDashboard() {
  const hydrated = useAdminHydrated();
  const orders = useOrdersStore((s) => s.orders);
  const products = useAdminStore((s) => s.products);
  const threshold = useAdminStore((s) => s.lowStockThreshold);

  if (!hydrated) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
        <Skeleton className="h-72 sm:col-span-2 lg:col-span-4" />
      </div>
    );
  }

  const toVerify = orders.filter((o) => o.status === "payment_sent").length;
  const awaiting = orders.filter((o) => o.status === "awaiting_payment").length;
  const revenue = orders
    .filter((o) => PAID.includes(o.status))
    .reduce((n, o) => n + o.total, 0);
  const active = products.filter((p) => p.status === "active");
  const lowStock = active.flatMap((p) =>
    SIZES.filter((s) => p.stock[s] <= threshold).map((size) => ({
      product: p,
      size,
      qty: p.stock[size],
    })),
  );

  return (
    <>
      <StaticModeNotice />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="To verify"
          value={toVerify}
          hint="Payment shared, needs checking"
          tone={toVerify ? "gold" : "default"}
        />
        <StatCard
          label="Awaiting payment"
          value={awaiting}
          hint="Placed, not paid yet"
        />
        <StatCard
          label="Revenue"
          value={formatPrice(revenue)}
          hint="Confirmed orders onwards"
        />
        <StatCard
          label="Low stock"
          value={lowStock.length}
          hint={`Sizes at ${threshold} or fewer`}
          tone={lowStock.length ? "danger" : "default"}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Panel
          title="Recent orders"
          actions={<ViewAll href="/admin/orders" />}
          bodyClassName="p-0"
        >
          {orders.length === 0 ? (
            <p className="p-5 text-sm text-muted">
              No orders yet. Orders placed on this browser show up here.
            </p>
          ) : (
            <div className={table.wrap}>
              <table className={table.table}>
                <thead>
                  <tr>
                    <th className={table.th}>Order</th>
                    <th className={table.th}>Customer</th>
                    <th className={table.th}>Status</th>
                    <th className={`${table.th} text-right`}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 6).map((o) => (
                    <tr key={o.id} className={table.row}>
                      <td className={table.td}>
                        <Link
                          href={`/admin/orders?id=${encodeURIComponent(o.id)}`}
                          className="font-semibold underline-offset-4 hover:underline"
                        >
                          {o.id}
                        </Link>
                        <p className="text-xs text-muted">
                          {formatDateTime(o.createdAt)}
                        </p>
                      </td>
                      <td className={table.td}>
                        {o.customer.fullName}
                        <p className="text-xs text-muted">{o.customer.city}</p>
                      </td>
                      <td className={table.td}>
                        <OrderStatusBadge status={o.status} />
                      </td>
                      <td className={`${table.td} text-right tabular-nums`}>
                        {formatPrice(o.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel
          title="Low stock"
          actions={<ViewAll href="/admin/inventory" label="Inventory" />}
        >
          {lowStock.length === 0 ? (
            <p className="text-sm text-muted">All sizes are well stocked.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-line">
              {lowStock.slice(0, 8).map(({ product, size, qty }) => (
                <li
                  key={`${product.id}-${size}`}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <span className="min-w-0 truncate">
                    {product.name}{" "}
                    <span className="text-muted">· {size}</span>
                  </span>
                  <span
                    className={
                      qty === 0
                        ? "font-semibold text-danger"
                        : "font-semibold text-gold-dark"
                    }
                  >
                    {qty === 0 ? "Sold out" : `${qty} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}

function ViewAll({ href, label = "View all" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-1 text-xs font-semibold text-gold-dark hover:underline"
    >
      {label} <ArrowRight className="size-3.5" aria-hidden />
    </Link>
  );
}
