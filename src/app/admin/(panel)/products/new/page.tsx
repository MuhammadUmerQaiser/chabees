import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductEditor } from "@/components/admin/products-manager";
import { Skeleton } from "@/components/ui/misc";

export const metadata: Metadata = { title: "New product" };

export default function AdminNewProductPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[600px]" />}>
      <ProductEditor mode="new" />
    </Suspense>
  );
}
