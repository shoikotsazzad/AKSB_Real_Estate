"use client";

import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Quote, Star } from "lucide-react";
import type { Review } from "@/lib/types";
import { initials } from "@/lib/format";

export function Stars({ rating, className = "h-4 w-4" }: { rating: number; className?: string }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`${className} ${i <= Math.round(rating) ? "fill-ink text-ink" : "text-soft"}`} aria-hidden />
      ))}
    </span>
  );
}

export function ReviewsSlider({ reviews }: { reviews: Review[] }) {
  const plugins = useMemo(() => [Autoplay({ delay: 6000, stopOnInteraction: true, stopOnMouseEnter: true })], []);
  const [ref, api] = useEmblaCarousel({ loop: reviews.length > 2, align: "start" }, plugins);
  const [index, setIndex] = useState(0);
  const [snaps, setSnaps] = useState<number[]>([]);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setIndex(api.selectedScrollSnap());
    const onInit = () => setSnaps(api.scrollSnapList());
    onInit();
    onSelect();
    api.on("select", onSelect).on("reInit", onInit).on("reInit", onSelect);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) api.plugins().autoplay?.stop();
  }, [api]);

  const prev = useCallback(() => api?.scrollPrev(), [api]);
  const next = useCallback(() => api?.scrollNext(), [api]);

  if (reviews.length === 0) {
    return <p className="rounded-3xl bg-surface p-8 text-muted">Customer reviews will appear here soon.</p>;
  }

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Customer reviews">
      <div ref={ref} className="overflow-hidden">
        <div className="-ml-4 flex touch-pan-y">
          {reviews.map((r, i) => (
            <div key={r.id} className={`min-w-0 shrink-0 basis-full pl-4 ${reviews.length > 1 ? "md:basis-1/2" : ""}`} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${reviews.length}`}>
              <figure className="flex h-full flex-col rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8">
                <Quote className="h-8 w-8 text-soft" aria-hidden />
                <blockquote className="mt-4 flex-1 text-base leading-relaxed text-ink/85 sm:text-lg">“{r.comment}”</blockquote>
                <figcaption className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-5">
                  <span className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-mist text-sm font-semibold" aria-hidden>
                      {initials(r.name) || "C"}
                    </span>
                    <span>
                      <span className="block font-medium">{r.name}</span>
                      <span className="text-xs text-muted">Homeowner</span>
                    </span>
                  </span>
                  <Stars rating={r.rating} />
                </figcaption>
              </figure>
            </div>
          ))}
        </div>
      </div>
      {snaps.length > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <div className="flex gap-1.5">
            {snaps.map((_, i) => (
              <button key={i} type="button" onClick={() => api?.scrollTo(i)} aria-label={`Go to review ${i + 1}`} aria-current={i === index}
                className="flex h-8 items-center">
                <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === index ? "w-8 bg-ink" : "w-3 bg-soft"}`} />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={prev} aria-label="Previous review" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface transition hover:border-ink/40">
              <ArrowLeft className="h-4 w-4" aria-hidden />
            </button>
            <button type="button" onClick={next} aria-label="Next review" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white transition hover:bg-accent-hover">
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
