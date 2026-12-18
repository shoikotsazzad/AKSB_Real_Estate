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
        <Star key={i} className={`${className} ${i <= Math.round(rating) ? "fill-sage text-sage" : "text-soft"}`} aria-hidden />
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
    <div role="region" aria-roledescription="carousel" aria-label="Customer reviews" className="flex h-full flex-col">
      <div ref={ref} className="h-full overflow-hidden">
        <div className="-ml-3 flex h-full touch-pan-y sm:-ml-4">
          {reviews.map((r, i) => (
            <div key={r.id} className={`min-w-0 shrink-0 pl-3 sm:pl-4 ${reviews.length > 1 ? "basis-[86%] sm:basis-full md:basis-1/2" : "basis-full"}`} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${reviews.length}`}>
              <figure className="flex h-full flex-col rounded-3xl bg-surface p-4 ring-1 ring-line transition duration-300 hover:shadow-[0_24px_50px_-30px_rgba(5,31,32,0.45)] hover:ring-sage sm:rounded-[2rem] sm:p-10">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-mint text-moss sm:h-12 sm:w-12 sm:rounded-2xl"><Quote className="h-4 w-4 sm:h-6 sm:w-6" aria-hidden /></span>
                  <span className="sm:hidden"><Stars rating={r.rating} className="h-3.5 w-3.5" /></span>
                </div>
                <blockquote className="mt-3 flex-1 font-display text-[15px] leading-snug text-ink sm:mt-6 sm:text-2xl">“{r.comment}”</blockquote>
                <figcaption className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3 sm:mt-6 sm:gap-4 sm:pt-5">
                  <span className="flex items-center gap-2.5 sm:gap-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-moss text-[11px] font-semibold text-white sm:h-11 sm:w-11 sm:text-sm" aria-hidden>
                      {initials(r.name) || "C"}
                    </span>
                    <span>
                      <span className="block text-sm font-medium sm:text-base">{r.name}</span>
                      <span className="block text-[11px] text-muted sm:text-xs">Homeowner</span>
                    </span>
                  </span>
                  <span className="hidden sm:block"><Stars rating={r.rating} /></span>
                </figcaption>
              </figure>
            </div>
          ))}
        </div>
      </div>
      {snaps.length > 1 && (
        <div className="mt-4 flex items-center justify-between sm:mt-6">
          <div className="flex gap-1.5">
            {snaps.map((_, i) => (
              <button key={i} type="button" onClick={() => api?.scrollTo(i)} aria-label={`Go to review ${i + 1}`} aria-current={i === index}
                className="flex h-8 items-center">
                <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === index ? "w-8 bg-moss" : "w-3 bg-soft"}`} />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={prev} aria-label="Previous review" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface transition hover:border-moss hover:text-moss">
              <ArrowLeft className="h-4 w-4" aria-hidden />
            </button>
            <button type="button" onClick={next} aria-label="Next review" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-accent text-white transition hover:bg-accent-hover">
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
