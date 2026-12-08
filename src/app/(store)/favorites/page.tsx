import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/misc";
import { FavoritesGrid } from "@/components/product/favorites-grid";

export const metadata: Metadata = {
  title: "Favourites",
  robots: { index: false, follow: false },
};

export default function FavoritesPage() {
  return (
    <>
      <PageHeader eyebrow="Saved for later" title="Favourites" />
      <div className="container-page py-12 sm:py-16">
        <FavoritesGrid />
      </div>
    </>
  );
}
