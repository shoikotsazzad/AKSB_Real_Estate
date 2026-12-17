"use client";

import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import type { Photo } from "@/lib/types";

function useSelected(api: ReturnType<typeof useEmblaCarousel>[1]) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!api) return;
    const on = () => setIndex(api.selectedScrollSnap());
    on();
    api.on("select", on).on("reInit", on);
    return () => {
      api.off("select", on).off("reInit", on);
    };
  }, [api]);
  return index;
}

function Lightbox({ photos, start, onClose }: { photos: Photo[]; start: number; onClose: () => void }) {
  const [ref, api] = useEmblaCarousel({ loop: photos.length > 1, startIndex: start });
  const index = useSelected(api);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") api?.scrollNext();
      if (e.key === "ArrowLeft") api?.scrollPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [api, onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-[90] flex animate-fade-in flex-col bg-black/95 text-white">
      <div className="flex items-center justify-between p-4">
        <span className="text-sm text-white/70 tabular-nums">
          {index + 1} / {photos.length}
        </span>
        <button type="button" onClick={onClose} autoFocus aria-label="Close photo viewer" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
      <div ref={ref} className="min-h-0 flex-1 overflow-hidden">
        <div className="flex h-full touch-pan-y">
          {photos.map((p) => (
            <div key={p.id} className="relative h-full min-w-0 shrink-0 basis-full px-2 sm:px-16">
              <Image src={p.url} alt={p.alt} fill sizes="100vw" className="object-contain" />
            </div>
          ))}
        </div>
      </div>
      <p className="px-4 py-3 text-center text-sm text-white/70">{photos[index]?.alt}</p>
      {photos.length > 1 && (
        <>
          <button type="button" onClick={() => api?.scrollPrev()} aria-label="Previous photo" className="absolute top-1/2 left-3 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 sm:inline-flex">
            <ArrowLeft className="h-5 w-5" aria-hidden />
          </button>
          <button type="button" onClick={() => api?.scrollNext()} aria-label="Next photo" className="absolute top-1/2 right-3 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 sm:inline-flex">
            <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        </>
      )}
    </div>
  );
}

/** Swipeable gallery with thumbnails and a full-screen viewer. */
export function ProjectGallery({ photos, name }: { photos: Photo[]; name: string }) {
  const [ref, api] = useEmblaCarousel({ loop: photos.length > 1, align: "center" });
  const index = useSelected(api);
  const [viewer, setViewer] = useState<number | null>(null);
  const close = useCallback(() => setViewer(null), []);

  return (
    <div role="region" aria-roledescription="carousel" aria-label={`${name} photos`}>
      <div className="relative">
        <div ref={ref} className="overflow-hidden rounded-[2rem]">
          <div className="flex touch-pan-y">
            {photos.map((p, i) => (
              <div key={p.id} className="min-w-0 shrink-0 basis-full" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${photos.length}`}>
                <button type="button" onClick={() => setViewer(i)} className="group relative block aspect-[4/3] w-full overflow-hidden bg-mist sm:aspect-[16/9]" aria-label={`Open photo: ${p.alt}`}>
                  <Image src={p.url} alt={p.alt} fill sizes="(min-width:1280px) 1200px, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
                  <span className="absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-full bg-black/55 px-3 py-2 text-xs text-white backdrop-blur" aria-hidden>
                    <Expand className="h-3.5 w-3.5" /> View
                  </span>
                </button>
              </div>
            ))}
          </div>
        </div>
        {photos.length > 1 && (
          <div className="absolute top-4 left-4 flex gap-2">
            <button type="button" onClick={() => api?.scrollPrev()} aria-label="Previous photo" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur hover:bg-white">
              <ArrowLeft className="h-4 w-4" aria-hidden />
            </button>
            <button type="button" onClick={() => api?.scrollNext()} aria-label="Next photo" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur hover:bg-white">
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        )}
      </div>

      {photos.length > 1 && (
        <ul className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
          {photos.map((p, i) => (
            <li key={p.id} className="shrink-0">
              <button type="button" onClick={() => api?.scrollTo(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === index}
                className={`relative block h-16 w-24 overflow-hidden rounded-xl bg-mist transition sm:h-20 sm:w-28 ${i === index ? "ring-2 ring-ink ring-offset-2 ring-offset-bg" : "opacity-60 hover:opacity-100"}`}>
                <Image src={p.url} alt="" fill sizes="112px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {viewer !== null && <Lightbox photos={photos} start={viewer} onClose={close} />}
    </div>
  );
}
