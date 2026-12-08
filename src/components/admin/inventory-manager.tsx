"use client";

import Link from "next/link";
import { useAdminHydrated } from "@/hooks/use-admin-hydrated";
import { cn } from "@/lib/utils";
import { totalStock, useAdminStore } from "@/store/admin";
import { SIZES } from "@/types";
import { Skeleton } from "@/components/ui/misc";
import { Panel, StaticModeNotice, table } from "./admin-ui";

export function InventoryManager() {
  const hydrated = useAdminHydrated();
  const products = useAdminStore((s) => s.products);
  const setStock = useAdminStore((s) => s.setStock);
  const threshold = useAdminStore((s) => s.lowStockThreshold);

  if (!hydrated) return <Skeleton className="h-96" />;

  return (
    <>
      <StaticModeNotice />
      <Panel bodyClassName="p-0">
        <div className={table.wrap}>
          <table className={cn(table.table, "min-w-[760px]")}>
            <caption className="sr-only">
              Units in stock per size. Highlighted cells are at or below{" "}
              {threshold}.
            </caption>
            <thead>
              <tr>
                <th className={table.th}>Product</th>
                {SIZES.map((s) => (
                  <th key={s} className={`${table.th} text-center`}>
                    {s}
                  </th>
                ))}
                <th className={`${table.th} text-right`}>Total</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className={table.row}>
                  <th scope="row" className={cn(table.td, "font-normal")}>
                    <Link
                      href={`/admin/products/edit?id=${encodeURIComponent(p.id)}`}
                      className="font-semibold underline-offset-4 hover:underline"
                    >
                      {p.name}
                    </Link>
                    {p.status === "draft" && (
                      <span className="ml-2 text-xs text-muted">Draft</span>
                    )}
                  </th>
                  {SIZES.map((size) => {
                    const qty = p.stock[size];
                    return (
                      <td key={size} className={cn(table.td, "px-2 text-center")}>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={9999}
                          aria-label={`${p.name} — ${size} stock`}
                          // Uncontrolled + key so typing isn't interrupted.
                          key={qty}
                          defaultValue={qty}
                          onBlur={(e) => {
                            const next = Number(e.target.value);
                            if (next !== qty) setStock(p.id, size, next);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") e.currentTarget.blur();
                          }}
                          className={cn(
                            "h-10 w-16 border text-center text-sm tabular-nums focus:border-ink focus:outline-none",
                            qty === 0
                              ? "border-danger/40 bg-danger/5 text-danger"
                              : qty <= threshold
                                ? "border-gold/50 bg-gold/10"
                                : "border-line bg-paper",
                          )}
                        />
                      </td>
                    );
                  })}
                  <td className={`${table.td} text-right font-semibold tabular-nums`}>
                    {totalStock(p)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <p className="mt-3 text-xs text-muted">
        Edit a number and press Enter or click away to save. Sizes at 0 show
        as sold out.
      </p>
    </>
  );
}
