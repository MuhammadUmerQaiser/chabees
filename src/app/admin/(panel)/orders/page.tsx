import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { OrdersManager } from "@/components/admin/orders-manager";
import { Skeleton } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Orders" };

export default function AdminOrdersPage() {
  return (
    <>
      <AdminPageHeader
        title="Orders"
        description="Verify payments, update status and add courier tracking."
      />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <OrdersManager />
      </Suspense>
    </>
  );
}
