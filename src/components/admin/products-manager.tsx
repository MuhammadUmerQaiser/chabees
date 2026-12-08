"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Download, PackageX, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useAdminHydrated } from "@/hooks/use-admin-hydrated";
import { formatPrice } from "@/lib/utils";
import { totalStock, useAdminStore } from "@/store/admin";
import { useUIStore } from "@/store/ui";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { ProductImage } from "@/components/product/product-image";
import { AdminPageHeader, Panel, StaticModeNotice, table } from "./admin-ui";
import { ProductForm } from "./product-form";

function downloadJson(data: unknown, filename: string) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  const a = Object.assign(document.createElement("a"), {
    href: url,
    download: filename,
  });
  a.click();
  URL.revokeObjectURL(url);
}

export function ProductsManager() {
  const hydrated = useAdminHydrated();
  const products = useAdminStore((s) => s.products);
  const categories = useAdminStore((s) => s.categories);
  const deleteProduct = useAdminStore((s) => s.deleteProduct);
  const toast = useUIStore((s) => s.toast);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.slug.includes(q) ||
            p.embroidery.toLowerCase().includes(q),
        )
      : products;
  }, [products, query]);

  const categoryName = (id: string) =>
    categories.find((c) => c.id === id)?.name ?? "—";

  return (
    <>
      <AdminPageHeader
        title="Products"
        description="Add, edit and publish tees."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={!hydrated}
              onClick={() =>
                downloadJson(
                  { exportedAt: new Date().toISOString(), products, categories },
                  `chabees-products-${new Date().toISOString().slice(0, 10)}.json`,
                )
              }
            >
              <Download className="size-3.5" aria-hidden /> Export JSON
            </Button>
            <ButtonLink href="/admin/products/new" size="sm">
              <Plus className="size-3.5" aria-hidden /> Add product
            </ButtonLink>
          </>
        }
      />
      <StaticModeNotice>
        Product changes are saved in this browser. Use{" "}
        <strong>Export JSON</strong> to hand them over until the backend is
        connected — then they&apos;ll publish to the store directly.
      </StaticModeNotice>

      {!hydrated ? (
        <Skeleton className="h-96" />
      ) : (
        <Panel bodyClassName="p-0">
          <div className="border-b border-line p-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products"
                aria-label="Search products"
                className="h-11 w-full border border-line bg-paper pr-4 pl-10 text-sm focus:border-ink focus:outline-none"
              />
            </div>
          </div>
          {visible.length === 0 ? (
            <EmptyState
              icon={<PackageX className="size-6" strokeWidth={1.5} />}
              title={products.length ? "No matches" : "No products yet"}
              action={
                <ButtonLink href="/admin/products/new">Add product</ButtonLink>
              }
            />
          ) : (
            <div className={table.wrap}>
              <table className={table.table}>
                <thead>
                  <tr>
                    <th className={table.th}>Product</th>
                    <th className={table.th}>Category</th>
                    <th className={table.th}>Stock</th>
                    <th className={table.th}>Status</th>
                    <th className={`${table.th} text-right`}>Price</th>
                    <th className={table.th}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((p) => {
                    const stock = totalStock(p);
                    return (
                      <tr key={p.id} className={table.row}>
                        <td className={table.td}>
                          <div className="flex items-center gap-3">
                            <div className="relative h-14 w-11 shrink-0">
                              {p.images[0] && (
                                <ProductImage
                                  image={p.images[0]}
                                  sizes="44px"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <Link
                                href={`/admin/products/edit?id=${encodeURIComponent(p.id)}`}
                                className="font-semibold underline-offset-4 hover:underline"
                              >
                                {p.name}
                              </Link>
                              <p className="truncate text-xs text-muted">
                                {p.color.name} · {p.embroidery}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className={table.td}>{categoryName(p.categoryId)}</td>
                        <td className={table.td}>
                          <span
                            className={
                              stock === 0 ? "font-semibold text-danger" : undefined
                            }
                          >
                            {stock === 0 ? "Sold out" : `${stock} units`}
                          </span>
                        </td>
                        <td className={table.td}>
                          <Badge tone={p.status === "active" ? "dark" : "outline"}>
                            {p.status === "active" ? "Active" : "Draft"}
                          </Badge>
                        </td>
                        <td className={`${table.td} text-right tabular-nums`}>
                          {formatPrice(p.price)}
                          {p.compareAtPrice && (
                            <p className="text-xs text-muted line-through">
                              {formatPrice(p.compareAtPrice)}
                            </p>
                          )}
                        </td>
                        <td className={`${table.td} text-right whitespace-nowrap`}>
                          <Link
                            href={`/admin/products/edit?id=${encodeURIComponent(p.id)}`}
                            aria-label={`Edit ${p.name}`}
                            title="Edit"
                            className="inline-flex size-10 items-center justify-center rounded-full transition-colors hover:bg-ink/5"
                          >
                            <Pencil className="size-4" aria-hidden />
                          </Link>
                          <IconButton
                            label={`Delete ${p.name}`}
                            className="text-danger hover:bg-danger/5"
                            onClick={() => {
                              if (!window.confirm(`Delete “${p.name}”?`)) return;
                              deleteProduct(p.id);
                              toast("Product deleted");
                            }}
                          >
                            <Trash2 className="size-4" />
                          </IconButton>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      )}
    </>
  );
}

/** /admin/products/new and /admin/products/edit?id=… */
export function ProductEditor({ mode }: { mode: "new" | "edit" }) {
  const hydrated = useAdminHydrated();
  const id = useSearchParams().get("id");
  const product = useAdminStore((s) =>
    mode === "edit" ? s.products.find((p) => p.id === id) : undefined,
  );

  if (!hydrated) return <Skeleton className="h-[600px]" />;

  if (mode === "edit" && !product) {
    return (
      <EmptyState
        icon={<PackageX className="size-6" strokeWidth={1.5} />}
        title="Product not found"
        action={<ButtonLink href="/admin/products">Back to products</ButtonLink>}
      />
    );
  }

  return (
    <>
      <AdminPageHeader
        title={product ? product.name : "New product"}
        description={product ? "Edit details, photos, stock and pricing." : "Fill in the details — save as draft until it's ready."}
      />
      <ProductForm key={product?.id ?? "new"} product={product} />
    </>
  );
}
