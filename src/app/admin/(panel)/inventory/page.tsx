import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { InventoryManager } from "@/components/admin/inventory-manager";

export const metadata: Metadata = { title: "Inventory" };

export default function AdminInventoryPage() {
  return (
    <>
      <AdminPageHeader
        title="Inventory"
        description="Stock per size for every product. Sizes at 0 sell out automatically."
      />
      <InventoryManager />
    </>
  );
}
