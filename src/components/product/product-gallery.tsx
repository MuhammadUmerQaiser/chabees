"use client";

import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import type { ProductImage as ProductImageType } from "@/types";
import { Modal } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { ProductImage } from "./product-image";

const MAIN_SIZES = "(min-width: 1024px) 55vw, 100vw";

/**
 * One scroll-snap track for every breakpoint (images are fetched once):
 * - mobile: swipe + dots
 * - desktop: thumbnails + hover zoom
 * - any: tap/click opens a full-screen lightbox
 */
export function ProductGallery({
  images,
  name,
}: {
  images: ProductImageType[];
  name: string;
}) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting)
            setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { root: track, threshold: 0.6 },
    );
    track
      .querySelectorAll("[data-index]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [images.length]);

  const scrollTo = useCallback((index: number, smooth = true) => {
    const track = trackRef.current;
    track?.scrollTo({
      left: index * track.clientWidth,
      behavior: smooth ? "smooth" : "instant",
    });
  }, []);

  // Write the zoom origin straight to CSS variables — no React re-renders.
  const onMove = useCallback((e: MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--zx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--zy", `${((e.clientY - r.top) / r.height) * 100}%`);
  }, []);

  return (
    <div className="lg:flex lg:gap-4">
      {images.length > 1 && (
        <div
          className="hidden w-20 shrink-0 flex-col gap-3 lg:flex"
          aria-label={`${name} thumbnails`}
        >
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              aria-current={active === i}
              aria-label={`Show image ${i + 1}`}
              onClick={() => scrollTo(i)}
              className={cn(
                "relative aspect-[4/5] w-full overflow-hidden transition-opacity duration-300",
                active === i
                  ? "opacity-100 ring-1 ring-ink ring-offset-2"
                  : "opacity-55 hover:opacity-100",
              )}
            >
              <ProductImage image={img} sizes="80px" />
            </button>
          ))}
        </div>
      )}

      <div className="relative min-w-0 flex-1">
        <div
          ref={trackRef}
          className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto"
          aria-roledescription="carousel"
          aria-label={`${name} images`}
        >
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              data-index={i}
              onMouseMove={onMove}
              onClick={() => {
                setActive(i);
                setLightbox(true);
              }}
              aria-label={`Image ${i + 1} of ${images.length} — open full screen`}
              className="group/zoom relative aspect-[4/5] w-full shrink-0 snap-center overflow-hidden lg:cursor-zoom-in"
            >
              <ProductImage
                image={img}
                sizes={MAIN_SIZES}
                fit="contain"
                preload={i === 0}
                quality={90}
                imgClassName="origin-[var(--zx,50%)_var(--zy,50%)] transition-transform duration-500 ease-(--ease-luxe) lg:group-hover/zoom:scale-[1.8]"
              />
            </button>
          ))}
        </div>

        <span className="pointer-events-none absolute right-4 bottom-4 hidden items-center gap-2 bg-paper/85 px-3 py-2 text-[0.6rem] font-bold tracking-[0.2em] uppercase backdrop-blur lg:flex">
          <ZoomIn className="size-3.5" aria-hidden /> Hover to zoom · Click to
          expand
        </span>

        {images.length > 1 && (
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2 lg:hidden">
            {images.map((img, i) => (
              <button
                key={img.src}
                type="button"
                onClick={() => scrollTo(i)}
                aria-label={`Go to image ${i + 1}`}
                className={cn(
                  "h-1 rounded-full bg-paper shadow transition-all duration-300",
                  active === i ? "w-6 opacity-100" : "w-2 opacity-60",
                )}
              />
            ))}
          </div>
        )}
      </div>

      <Lightbox
        open={lightbox}
        onClose={() => setLightbox(false)}
        images={images}
        index={active}
        onIndexChange={(i) => {
          setActive(i);
          scrollTo(i, false);
        }}
        name={name}
      />
    </div>
  );
}

function Lightbox({
  open,
  onClose,
  images,
  index,
  onIndexChange,
  name,
}: {
  open: boolean;
  onClose: () => void;
  images: ProductImageType[];
  index: number;
  onIndexChange: (i: number) => void;
  name: string;
}) {
  const go = useCallback(
    (dir: 1 | -1) =>
      onIndexChange((index + dir + images.length) % images.length),
    [index, images.length, onIndexChange],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);

  const image = images[index];
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${name} — ${index + 1} / ${images.length}`}
      size="full"
    >
      <div className="relative h-full min-h-[65dvh]">
        {open && (
          <ProductImage
            key={image.src}
            image={image}
            sizes="100vw"
            fit="contain"
            quality={90}
            className="animate-fade-in"
          />
        )}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous image"
              className="absolute top-1/2 left-2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-paper/90 shadow hover:bg-paper"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next image"
              className="absolute top-1/2 right-2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-paper/90 shadow hover:bg-paper"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>
    </Modal>
  );
}
