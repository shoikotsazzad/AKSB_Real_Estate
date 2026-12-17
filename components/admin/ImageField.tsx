"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import type { Photo } from "@/lib/types";
import { uploadImage } from "@/lib/image-client";
import { useFeedback } from "./Feedback";

/** Single image picker with preview (logo, banner, team photo, page image). */
export function ImageField({
  label,
  value,
  onChange,
  hint,
  aspect = "aspect-[16/9]",
  fit = "cover",
  maxSide,
  alt = "",
}: {
  label: string;
  value?: Photo;
  onChange: (p?: Photo) => void;
  hint?: string;
  aspect?: string;
  fit?: "cover" | "contain";
  maxSide?: number;
  alt?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const { toast, confirm } = useFeedback();

  async function pick(file?: File) {
    if (!file) return;
    const local = URL.createObjectURL(file);
    setPreview(local);
    setBusy(true);
    try {
      const photo = await uploadImage(file, alt || value?.alt, maxSide);
      onChange(photo);
      toast("Image uploaded. Remember to save.", "info");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Upload failed", "error");
    } finally {
      setBusy(false);
      setPreview(null);
      URL.revokeObjectURL(local);
      if (input.current) input.current.value = "";
    }
  }

  const src = preview ?? value?.url;

  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <div
        className={`group relative ${aspect} w-full overflow-hidden rounded-2xl bg-mist ring-1 ring-line`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files?.[0]);
        }}
      >
        {src ? (
          <Image src={src} alt={value?.alt ?? ""} fill sizes="400px" className={fit === "contain" ? "object-contain p-3" : "object-cover"} unoptimized />
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="flex h-full w-full flex-col items-center justify-center gap-2 text-sm text-muted hover:text-ink">
            <ImagePlus className="h-6 w-6" aria-hidden /> Click or drop an image
          </button>
        )}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm font-medium" role="status">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden /> Compressing & uploading…
          </div>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={() => input.current?.click()} disabled={busy}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-surface px-3 text-xs font-medium ring-1 ring-line hover:ring-ink/30">
          <Upload className="h-3.5 w-3.5" aria-hidden /> {value ? "Replace" : "Upload"}
        </button>
        {value && (
          <button type="button" disabled={busy}
            onClick={async () => (await confirm({ title: "Remove this image?", confirm: "Remove", danger: true })) && onChange(undefined)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-danger hover:bg-danger/10">
            <Trash2 className="h-3.5 w-3.5" aria-hidden /> Remove
          </button>
        )}
      </div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label={`Upload ${label}`} onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  );
}
