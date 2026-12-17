import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/auth";
import { storage } from "@/lib/store";

const TYPES: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif", "image/avif": "avif" };
const MAX = 4 * 1024 * 1024; // photos are compressed in the browser first; 4 MB also fits Vercel's request limit

/** Upload one photo (multipart field "file"). Returns its public URL. */
export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ ok: false, error: "No file received." }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return Response.json({ ok: false, error: "Only JPG, PNG, WebP, GIF or AVIF images are allowed." }, { status: 415 });
  if (file.size > MAX) return Response.json({ ok: false, error: "Image is larger than 4 MB after compression." }, { status: 413 });

  const name = `${new Date().toISOString().slice(0, 10)}-${randomUUID().slice(0, 12)}.${ext}`;
  try {
    const store = await storage();
    const url = await store.putFile(name, Buffer.from(await file.arrayBuffer()), file.type);
    return Response.json({ ok: true, url });
  } catch (err) {
    console.error("[upload] failed", err);
    return Response.json({ ok: false, error: "Upload failed. Check the storage settings." }, { status: 500 });
  }
}
