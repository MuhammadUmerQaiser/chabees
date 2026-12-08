"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useAdminHydrated } from "@/hooks/use-admin-hydrated";
import { cn, formatDateTime, formatPrice } from "@/lib/utils";
import { useOrdersStore } from "@/store/orders";
import { ORDER_STATUSES, type OrderStatus } from "@/types";
import { Skeleton } from "@/components/ui/misc";
import {
  OrderStatusBadge,
  orderStatusMeta,
} from "@/components/checkout/order-status";
import { Panel, StaticModeNotice, table } from "./admin-ui";
import { OrderDrawer } from "./order-drawer";

type Filter = OrderStatus | "all";

export function OrdersManager() {
  const hydrated = useAdminHydrated();
  const orders = useOrdersStore((s) => s.orders);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const openId = params.get("id");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const c: Partial<Record<Filter, number>> = { all: orders.length };
    for (const o of orders) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const digits = q.replace(/\D/g, "");
    return orders.filter(
      (o) =>
        (filter === "all" || o.status === filter) &&
        (!q ||
          o.id.toLowerCase().includes(q) ||
          o.customer.fullName.toLowerCase().includes(q) ||
          o.customer.city.toLowerCase().includes(q) ||
          (digits.length > 2 &&
            o.customer.phone.replace(/\D/g, "").includes(digits))),
    );
  }, [orders, filter, query]);

  // The open order lives in the URL (?id=) so it can be linked to.
  const setOpen = (id: string | null) =>
    router.replace(id ? `${pathname}?id=${encodeURIComponent(id)}` : pathname, {
      scroll: false,
    });

  if (!hydrated) return <Skeleton className="h-96" />;

  const filters: Filter[] = ["all", ...ORDER_STATUSES];

  return (
    <>
      <StaticModeNotice>
        Orders appear here when they&apos;re placed from this browser. Until the
        backend is connected, customers&apos; orders reach you on WhatsApp —
        their tracking page updates once orders are stored on the server.
      </StaticModeNotice>

      <Panel bodyClassName="p-0">
        <div className="flex flex-col gap-4 border-b border-line p-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search order, name, phone or city"
              aria-label="Search orders"
              className="h-11 w-full border border-line bg-paper pr-4 pl-10 text-sm focus:border-ink focus:outline-none"
            />
          </div>
          <div
            role="group"
            aria-label="Filter by status"
            className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4"
          >
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  "shrink-0 border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors",
                  filter === f
                    ? "border-ink bg-ink text-paper"
                    : "border-line text-muted hover:border-ink hover:text-ink",
                )}
              >
                {f === "all" ? "All" : orderStatusMeta[f].label}{" "}
                <span className="opacity-60">{counts[f] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">
            {orders.length ? "No orders match." : "No orders yet."}
          </p>
        ) : (
          <div className={table.wrap}>
            <table className={table.table}>
              <thead>
                <tr>
                  <th className={table.th}>Order</th>
                  <th className={table.th}>Customer</th>
                  <th className={table.th}>Items</th>
                  <th className={table.th}>Status</th>
                  <th className={`${table.th} text-right`}>Total</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((o) => (
                  <tr key={o.id} className={table.row}>
                    <td className={table.td}>
                      <button
                        type="button"
                        onClick={() => setOpen(o.id)}
                        className="text-left font-semibold underline-offset-4 hover:underline"
                      >
                        {o.id}
                      </button>
                      <p className="text-xs text-muted">
                        {formatDateTime(o.createdAt)}
                      </p>
                    </td>
                    <td className={table.td}>
                      {o.customer.fullName}
                      <p className="text-xs text-muted">
                        {o.customer.city} · {o.customer.phone}
                      </p>
                    </td>
                    <td className={table.td}>
                      {o.lines.reduce((n, l) => n + l.quantity, 0)}
                      {o.lines.some((l) => l.selection.kind === "custom") && (
                        <span className="ml-2 text-xs font-semibold text-gold-dark">
                          Custom
                        </span>
                      )}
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

      <OrderDrawer
        order={orders.find((o) => o.id === openId)}
        onClose={() => setOpen(null)}
      />
    </>
  );
}
