import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ConfirmationSkeleton,
  OrderConfirmation,
} from "@/components/checkout/order-confirmation";

export const metadata: Metadata = {
  title: "Order placed",
  robots: { index: false, follow: false },
};

export default function OrderConfirmedPage() {
  return (
    <Suspense fallback={<ConfirmationSkeleton />}>
      <OrderConfirmation />
    </Suspense>
  );
}
