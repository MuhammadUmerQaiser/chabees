import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, Skeleton } from "@/components/ui/misc";
import { TrackOrder } from "@/components/track/track-order";

export const metadata: Metadata = {
  title: "Track your order",
  description:
    "Track your CHABEES order — from payment verification and embroidery to delivery.",
  alternates: { canonical: "/track" },
};

export default function TrackPage() {
  return (
    <>
      <PageHeader
        eyebrow="Order status"
        title="Track your order"
        description="Enter your order number and the mobile number you used at checkout."
      />
      <div className="container-page max-w-5xl py-12 sm:py-16">
        <Suspense fallback={<Skeleton className="h-80" />}>
          <TrackOrder />
        </Suspense>
      </div>
    </>
  );
}
