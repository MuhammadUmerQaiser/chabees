"use client";

import { Heart } from "lucide-react";
import { m } from "motion/react";
import { useFavorite } from "@/hooks/use-favorite";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  productId,
  productName,
  variant = "floating",
  className,
}: {
  productId: string;
  productName: string;
  variant?: "floating" | "outline";
  className?: string;
}) {
  const hydrated = useHydrated();
  const { isFavorite, toggle } = useFavorite(productId, productName);
  const active = hydrated && isFavorite;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={active}
      aria-label={
        active
          ? `Remove ${productName} from favourites`
          : `Save ${productName} to favourites`
      }
      className={cn(
        "z-10 inline-flex items-center justify-center transition-colors duration-200",
        variant === "floating" &&
          "size-9 rounded-full bg-paper/85 backdrop-blur hover:bg-paper",
        variant === "outline" &&
          "size-12 shrink-0 border border-line hover:border-ink",
        className,
      )}
    >
      <m.span
        key={String(active)}
        initial={{ scale: active ? 0.6 : 1 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 15 }}
        className="flex"
      >
        <Heart
          className={cn(
            "size-[18px] transition-colors",
            active ? "fill-gold text-gold" : "text-ink",
          )}
          strokeWidth={1.5}
        />
      </m.span>
    </button>
  );
}
