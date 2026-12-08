import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/misc";
import { OrdersList } from "@/components/checkout/orders-list";

export const metadata: Metadata = {
  title: "My orders",
  robots: { index: false, follow: false },
};

export default function OrdersPage() {
  return (
    <>
      <PageHeader
        eyebrow="Your account"
        title="My orders"
        description="Orders placed from this browser. Tap an order to see payment details again."
      />
      <div className="container-page max-w-4xl py-12">
        <OrdersList />
      </div>
    </>
  );
}
