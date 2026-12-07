import Image from "next/image";
import type { ProductImage as ProductImageType } from "@/types";
import { cn } from "@/lib/utils";

interface ProductImageProps {
  image: ProductImageType;
  /** Responsive sizes hint — ALWAYS pass an accurate value for the layout. */
  sizes: string;
  /** Above-the-fold / LCP image: load eagerly and preload. */
  preload?: boolean;
  fit?: "cover" | "contain";
  className?: string;
  imgClassName?: string;
  quality?: 75 | 90;
}

/**
 * The one image component for product photography.
 * - next/image → AVIF/WebP, responsive srcset, lazy by default
 * - blur placeholder from the manifest/API (no layout shift, no flash)
 * - `contain` mode fills letterbox space with a blurred copy of the photo,
 *   so images of any aspect ratio sit nicely in a fixed frame.
 *
 * Fills its parent: the parent must be `relative` with a size/aspect ratio.
 */
export function ProductImage({
  image,
  sizes,
  preload,
  fit = "cover",
  className,
  imgClassName,
  quality = 75,
}: ProductImageProps) {
  return (
    <div className={cn("absolute inset-0 overflow-hidden bg-bone", className)}>
      {fit === "contain" && image.blurDataURL && (
        <div
          aria-hidden
          className="absolute inset-0 scale-125 bg-cover bg-center blur-2xl"
          style={{ backgroundImage: `url("${image.blurDataURL}")` }}
        />
      )}
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        quality={quality}
        preload={preload}
        loading={preload ? "eager" : "lazy"}
        fetchPriority={preload ? "high" : undefined}
        placeholder={image.blurDataURL ? "blur" : "empty"}
        blurDataURL={image.blurDataURL}
        className={cn(
          fit === "cover" ? "object-cover" : "object-contain",
          imgClassName,
        )}
        draggable={false}
      />
    </div>
  );
}
