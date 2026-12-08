import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { AdminDashboard } from "@/components/admin/dashboard";

export const metadata: Metadata = { title: "Dashboard" };

export default function AdminHomePage() {
  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        description="Orders to act on, revenue and stock at a glance."
      />
      <AdminDashboard />
    </>
  );
}
