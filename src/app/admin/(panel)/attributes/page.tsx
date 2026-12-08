import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { AttributesManager } from "@/components/admin/attributes-manager";

export const metadata: Metadata = { title: "Attributes" };

export default function AdminAttributesPage() {
  return (
    <>
      <AdminPageHeader
        title="Attributes"
        description="Dropdown options for embroidery, fabric and fit. You can also add new ones straight from the product form."
      />
      <AttributesManager />
    </>
  );
}
