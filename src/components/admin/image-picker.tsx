"use client";

import { useId, useState, type ChangeEvent } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Images,
  Star,
  X,
} from "lucide-react";
import { resizeImageFile, UploadError } from "@/lib/admin/image-upload";
import { cn } from "@/lib/utils";
import { getImageLibrary } from "@/services/catalog";
import { useUIStore } from "@/store/ui";
import type { ProductImage as ProductImageType } from "@/types";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { ProductImage } from "@/components/product/product-image";

const MAX_IMAGES = 8;
const library = getImageLibrary();

export function ImagePicker({
  images,
  onChange,
  alt,
  error,
}: {
  images: ProductImageType[];
  onChange: (images: ProductImageType[]) => void;
  /** Default alt text for new photos (the product name). */
  alt: string;
  error?: string;
}) {
  const inputId = useId();
  const errorId = useId();
  const toast = useUIStore((s) => s.toast);
  const [busy, setBusy] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const room = MAX_IMAGES - images.length;
  const altText = alt.trim() || "Product photo";

  async function onFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, room);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    const added: ProductImageType[] = [];
    for (const file of files) {
      try {
        added.push(await resizeImageFile(file, altText));
      } catch (err) {
        toast(err instanceof UploadError ? err.message : "Upload failed", {
          tone: "error",
        });
      }
    }
    setBusy(false);
    if (added.length) onChange([...images, ...added]);
  }

  function addFromLibrary() {
    const chosen = library
      .filter((a) => picked.includes(a.key))
      .slice(0, room)
      .map(({ src, width, height, blurDataURL }) => ({
        src,
        width,
        height,
        blurDataURL,
        alt: altText,
      }));
    onChange([...images, ...chosen]);
    setPicked([]);
    setLibraryOpen(false);
  }

  const makeCover = (i: number) =>
    onChange([images[i], ...images.filter((_, j) => j !== i)]);
  const remove = (i: number) => onChange(images.filter((_, j) => j !== i));
  /** Swap a photo with its neighbour (dir -1 = left, 1 = right). */
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const inUse = new Set(images.map((img) => img.src));

  return (
    <div className="flex flex-col gap-3">
      <ul
        className="grid grid-cols-3 gap-3 sm:grid-cols-4"
        aria-describedby={error ? errorId : undefined}
      >
        {images.map((img, i) => {
          const isCover = i === 0;
          return (
            <li
              key={`${img.src.slice(-40)}-${i}`}
              className={cn(
                "relative aspect-4/5 overflow-hidden border",
                isCover ? "border-gold ring-1 ring-gold" : "border-line",
              )}
            >
              <ProductImage image={img} sizes="180px" fit="contain" />

              {isCover && (
                <span className="absolute top-2 left-2 flex items-center gap-1 bg-gold px-2 py-1 text-[0.55rem] font-bold tracking-[0.16em] text-paper uppercase">
                  <Star className="size-3 fill-current" aria-hidden /> Cover
                </span>
              )}
              <IconButton
                label={`Remove photo ${i + 1}`}
                onClick={() => remove(i)}
                className="absolute top-1.5 right-1.5 size-8 bg-paper/90 shadow-sm hover:bg-paper hover:text-danger"
              >
                <X className="size-4" />
              </IconButton>

              {/* Order + cover controls */}
              <div className="absolute inset-x-0 bottom-0 flex items-center border-t border-line bg-paper/95 backdrop-blur">
                <IconButton
                  label={`Move photo ${i + 1} left`}
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  className="size-8 shrink-0 rounded-none hover:bg-bone"
                >
                  <ChevronLeft className="size-4" />
                </IconButton>
                {isCover ? (
                  <span className="flex-1 text-center text-[0.6rem] font-bold tracking-[0.14em] text-gold-dark uppercase">
                    Cover photo
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => makeCover(i)}
                    className="h-8 flex-1 text-[0.6rem] font-bold tracking-[0.14em] uppercase transition-colors hover:bg-bone hover:text-gold-dark"
                  >
                    Set as cover
                  </button>
                )}
                <IconButton
                  label={`Move photo ${i + 1} right`}
                  onClick={() => move(i, 1)}
                  disabled={i === images.length - 1}
                  className="size-8 shrink-0 rounded-none hover:bg-bone"
                >
                  <ChevronRight className="size-4" />
                </IconButton>
              </div>
            </li>
          );
        })}
        {room > 0 && (
          <li className="flex aspect-4/5 flex-col gap-2">
            <label
              htmlFor={inputId}
              className={cn(
                "flex flex-1 cursor-pointer flex-col items-center justify-center gap-1 border border-dashed border-line text-xs font-semibold text-muted transition-colors hover:border-ink hover:text-ink",
                busy && "pointer-events-none opacity-50",
              )}
            >
              <ImagePlus className="size-5" aria-hidden />
              {busy ? "Processing…" : "Upload"}
            </label>
            <input
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="sr-only"
              onChange={onFiles}
              disabled={busy}
            />
            <button
              type="button"
              onClick={() => setLibraryOpen(true)}
              className="flex h-9 items-center justify-center gap-1.5 border border-line text-xs font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
            >
              <Images className="size-4" aria-hidden /> Library
            </button>
          </li>
        )}
      </ul>
      {error ? (
        <p id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : (
        <p className="text-xs text-muted">
          The first photo is the cover — use “Set as cover” or the arrows to reorder. Up to {MAX_IMAGES} photos — uploads are
          resized and stripped of location data.
        </p>
      )}

      <Modal
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        title="Photo library"
        size="lg"
        footer={
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-muted">
              {picked.length} selected · {room} slot{room === 1 ? "" : "s"} left
            </p>
            <Button
              size="sm"
              onClick={addFromLibrary}
              disabled={!picked.length}
            >
              Add photos
            </Button>
          </div>
        }
      >
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {library.map((asset) => {
            const selected = picked.includes(asset.key);
            const used = inUse.has(asset.src);
            return (
              <li key={asset.key}>
                <button
                  type="button"
                  aria-pressed={selected}
                  disabled={used || (!selected && picked.length >= room)}
                  onClick={() =>
                    setPicked((p) =>
                      selected ? p.filter((k) => k !== asset.key) : [...p, asset.key],
                    )
                  }
                  className={cn(
                    "relative block aspect-4/5 w-full border-2 transition-colors disabled:opacity-40",
                    selected ? "border-gold" : "border-transparent hover:border-line",
                  )}
                >
                  <ProductImage
                    image={{ ...asset, alt: "" }}
                    sizes="160px"
                    fit="contain"
                  />
                  {selected && (
                    <span className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-gold text-paper">
                      <Check className="size-3.5" aria-hidden />
                    </span>
                  )}
                  <span className="sr-only">{asset.key}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </Modal>
    </div>
  );
}
