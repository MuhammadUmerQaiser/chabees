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
        description="Enter your order number to see exactly where your tee is."
      />
      <div className="container-page py-12 sm:py-16">
        <Suspense fallback={<Skeleton className="mx-auto h-24 max-w-2xl" />}>
          <TrackOrder />
        </Suspense>
      </div>
    </>
  );
}
