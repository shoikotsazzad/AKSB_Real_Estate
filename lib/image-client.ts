// Browser-side photo compression + upload. Large photos are resized and re-encoded
// (WebP) before upload, so pages load fast and uploads stay under hosting limits.
import type { Photo } from "./types";

const MAX_SIDE = 1920;
const QUALITY = 0.82;
const MAX_INPUT = 25 * 1024 * 1024;

async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions);
    } catch {
      /* fall back below (e.g. older Safari) */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function compressImage(file: File, maxSide = MAX_SIDE): Promise<{ blob: Blob; w: number; h: number }> {
  if (!file.type.startsWith("image/")) throw new Error(`${file.name} is not an image.`);
  if (file.size > MAX_INPUT) throw new Error(`${file.name} is larger than 25 MB.`);
  if (file.type === "image/gif") {
    // Keep animated GIFs as they are (canvas would flatten them).
    const img = await decode(file);
    return { blob: file, w: img.width, h: img.height };
  }
  const img = await decode(file);
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser cannot process images.");
  ctx.drawImage(img, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", QUALITY));
  if (blob && blob.type === "image/webp") return { blob, w, h };
  // Safari without WebP encoding: fall back to JPEG.
  const jpg = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", QUALITY));
  if (!jpg) throw new Error("Could not compress the image.");
  return { blob: jpg, w, h };
}

/** Compress, upload, and return a Photo ready to store in content. */
export async function uploadImage(file: File, alt = "", maxSide?: number): Promise<Photo> {
  const { blob, w, h } = await compressImage(file, maxSide);
  const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/gif" ? "gif" : "jpg";
  const form = new FormData();
  form.append("file", new File([blob], `photo.${ext}`, { type: blob.type }));
  const res = await fetch("/api/admin/upload", { method: "POST", body: form });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.ok) throw new Error(json.error || "Upload failed.");
  return { id: crypto.randomUUID(), url: json.url, alt: alt || file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "), w, h };
}
