import { MAX_UPLOAD_CHARS } from "@/lib/admin/schemas";
import type { ProductImage } from "@/types";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_BYTES = 15 * 1024 * 1024;

export class UploadError extends Error {}

/**
 * STATIC MODE upload: resizes a photo in the browser and returns it as a
 * data URL (with a tiny blur placeholder) so it can be stored locally.
 * Re-encoding through a canvas also strips EXIF/GPS metadata.
 *
 * TODO(backend): upload the original to storage/CDN instead and return its
 * URL + width/height + blurDataURL (same ProductImage shape).
 */
export async function resizeImageFile(
  file: File,
  alt: string,
): Promise<ProductImage> {
  if (!ACCEPTED.includes(file.type)) {
    throw new UploadError("Use a JPG, PNG or WebP photo.");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new UploadError("That photo is over 15 MB.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new UploadError("Couldn't read that image.");
  }

  try {
    for (const [maxSide, quality] of [
      [1200, 0.82],
      [1000, 0.75],
      [800, 0.7],
    ] as const) {
      const { canvas, width, height } = draw(bitmap, maxSide);
      const src = canvas.toDataURL("image/jpeg", quality);
      if (src.length <= MAX_UPLOAD_CHARS) {
        const blurDataURL = draw(bitmap, 12).canvas.toDataURL("image/jpeg", 0.5);
        return { src, width, height, blurDataURL, alt };
      }
    }
    throw new UploadError("That photo is too detailed to store — try a smaller one.");
  } finally {
    bitmap.close();
  }
}

function draw(bitmap: ImageBitmap, maxSide: number) {
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new UploadError("Your browser can't process images.");
  ctx.fillStyle = "#ffffff"; // flatten transparent PNGs onto white
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  return { canvas, width, height };
}
