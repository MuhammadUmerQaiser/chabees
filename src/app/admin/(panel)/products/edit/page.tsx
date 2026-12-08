import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductEditor } from "@/components/admin/products-manager";
import { Skeleton } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Edit product" };

export default function AdminEditProductPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[600px]" />}>
      <ProductEditor mode="edit" />
    </Suspense>
  );
}
