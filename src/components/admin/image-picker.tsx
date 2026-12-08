"use client";

import { useId, useState, type ChangeEvent } from "react";
import { Check, ImagePlus, Images, Star, X } from "lucide-react";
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
  const inUse = new Set(images.map((img) => img.src));

  return (
    <div className="flex flex-col gap-3">
      <ul
        className="grid grid-cols-3 gap-3 sm:grid-cols-4"
        aria-describedby={error ? errorId : undefined}
      >
        {images.map((img, i) => (
          <li key={`${img.src.slice(-40)}-${i}`} className="relative aspect-4/5">
            <ProductImage image={img} sizes="160px" fit="contain" />
            {i === 0 && (
              <span className="absolute top-1.5 left-1.5 bg-ink px-1.5 py-0.5 text-[0.55rem] font-bold tracking-[0.16em] text-paper uppercase">
                Cover
              </span>
            )}
            <div className="absolute top-1 right-1 flex flex-col gap-1">
              <IconButton
                label="Remove photo"
                onClick={() => remove(i)}
                className="size-8 bg-paper/90 hover:bg-paper"
              >
                <X className="size-4" />
              </IconButton>
              {i > 0 && (
                <IconButton
                  label="Make cover photo"
                  onClick={() => makeCover(i)}
                  className="size-8 bg-paper/90 hover:bg-paper"
                >
                  <Star className="size-4" />
                </IconButton>
              )}
            </div>
          </li>
        ))}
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
          First photo is the cover. Up to {MAX_IMAGES} photos — uploads are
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
