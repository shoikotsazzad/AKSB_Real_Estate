"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import type { Photo } from "@/lib/types";
import { uploadImage } from "@/lib/image-client";
import { useFeedback } from "./Feedback";
import { SortableList } from "./Sortable";
import { inputCls } from "./ui";

type Pending = { id: string; url: string; name: string };

/** Project photos: multi-upload with preview, drag to reorder, set cover, edit alt text, delete. */
export function GalleryManager({
  photos,
  coverId,
  onChange,
  altPrefix,
}: {
  photos: Photo[];
  coverId?: string;
  onChange: (photos: Photo[], coverId?: string) => void;
  altPrefix: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Pending[]>([]);
  const [over, setOver] = useState(false);
  const { toast, confirm } = useFeedback();
  const cover = photos.find((p) => p.id === coverId)?.id ?? photos[0]?.id;

  async function add(files: FileList | File[] | null) {
    const list = Array.from(files ?? []).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    const previews = list.map((f) => ({ id: crypto.randomUUID(), url: URL.createObjectURL(f), name: f.name }));
    setPending((p) => [...p, ...previews]);
    const added: Photo[] = [];
    let failed = 0;
    // Upload one by one to keep memory use low on phones.
    for (const [i, file] of list.entries()) {
      try {
        added.push(await uploadImage(file, `${altPrefix} photo`));
      } catch (e) {
        failed++;
        toast(e instanceof Error ? e.message : `Could not upload ${file.name}`, "error");
      } finally {
        URL.revokeObjectURL(previews[i].url);
        setPending((p) => p.filter((x) => x.id !== previews[i].id));
      }
    }
    if (added.length) {
      const next = [...photos, ...added];
      onChange(next, cover ?? next[0]?.id);
      toast(`${added.length} photo${added.length > 1 ? "s" : ""} added${failed ? `, ${failed} failed` : ""}. Save to publish.`, "info");
    }
    if (input.current) input.current.value = "";
  }

  const update = (id: string, patch: Partial<Photo>) => onChange(photos.map((p) => (p.id === id ? { ...p, ...patch } : p)), cover);

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${over ? "border-ink bg-mist" : "border-line"}`}
      >
        <ImagePlus className="h-7 w-7 text-muted" aria-hidden />
        <p className="mt-2 text-sm font-medium">Drop photos here or</p>
        <button type="button" onClick={() => input.current?.click()} className="mt-2 inline-flex min-h-10 items-center rounded-full bg-accent px-4 text-sm font-medium text-white hover:bg-accent-hover">
          Choose from device
        </button>
        <p className="mt-2 text-xs text-muted">Large photos are compressed automatically (max 1920px, WebP).</p>
        <input ref={input} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1} aria-label="Upload project photos" onChange={(e) => add(e.target.files)} />
      </div>

      {photos.length === 0 && pending.length === 0 && (
        <p className="mt-3 text-sm text-muted">No photos yet. A placeholder image is shown on the website until you add some.</p>
      )}

      <SortableList items={photos} onChange={(next) => onChange(next, cover)} layout="grid" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {(p, handle) => (
          <div className={`overflow-hidden rounded-2xl bg-surface ring-1 ${p.id === cover ? "ring-2 ring-ink" : "ring-line"}`}>
            <div className="relative aspect-[4/3] bg-mist">
              <Image src={p.url} alt={p.alt} fill sizes="240px" className="object-cover" />
              {p.id === cover && <span className="absolute top-2 left-2 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-white">COVER</span>}
              <span className="absolute top-1.5 right-1.5 rounded-lg bg-white/90">{handle}</span>
            </div>
            <div className="space-y-2 p-2">
              <label className="sr-only" htmlFor={`alt-${p.id}`}>Photo description</label>
              <input id={`alt-${p.id}`} className={`${inputCls} py-1.5 text-xs`} value={p.alt} placeholder="Describe the photo" onChange={(e) => update(p.id, { alt: e.target.value })} />
              <div className="flex gap-1">
                <button type="button" disabled={p.id === cover} onClick={() => onChange(photos, p.id)}
                  className="inline-flex min-h-8 flex-1 items-center justify-center gap-1 rounded-lg text-xs font-medium ring-1 ring-line hover:bg-mist disabled:opacity-50">
                  <Star className="h-3.5 w-3.5" aria-hidden /> {p.id === cover ? "Cover" : "Set cover"}
                </button>
                <button type="button" aria-label="Delete photo"
                  onClick={async () => {
                    if (!(await confirm({ title: "Delete this photo?", text: "It is removed from the website when you save.", confirm: "Delete", danger: true }))) return;
                    const next = photos.filter((x) => x.id !== p.id);
                    onChange(next, p.id === cover ? next[0]?.id : cover);
                  }}
                  className="inline-flex min-h-8 w-8 items-center justify-center rounded-lg text-danger ring-1 ring-line hover:bg-danger/10">
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                </button>
              </div>
            </div>
          </div>
        )}
      </SortableList>

      {pending.length > 0 && (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {pending.map((p) => (
            <li key={p.id} className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-mist">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt="" className="h-full w-full object-cover opacity-50" />
              <span className="absolute inset-0 flex items-center justify-center text-xs font-medium" role="status">
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden /> Uploading…
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
