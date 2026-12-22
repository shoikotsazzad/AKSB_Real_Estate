"use client";

import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, Quote, Star } from "lucide-react";
import type { Review } from "@/lib/types";
import { initials, monthYear, timeAgo } from "@/lib/format";

export function Stars({ rating, className = "h-4 w-4" }: { rating: number; className?: string }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`${className} ${i <= Math.round(rating) ? "fill-success text-success" : "text-soft"}`} aria-hidden />
      ))}
    </span>
  );
}

const noop = () => () => {};

/** Left: quote mark, heading, arrows with a progress line. Right: speech-bubble cards, the last one cut off at the edge. */
export function ReviewsSlider({ heading, reviews }: { heading: string; reviews: Review[] }) {
  const plugins = useMemo(() => [Autoplay({ delay: 6000, stopOnInteraction: true, stopOnMouseEnter: true })], []);
  const [ref, api] = useEmblaCarousel({ loop: reviews.length > 3, align: "start" }, plugins);
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(reviews.length);
  // "2 weeks ago" depends on today's date, so it is worked out in the browser.
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  useEffect(() => {
    if (!api) return;
    const update = () => {
      setIndex(api.selectedScrollSnap());
      setCount(api.scrollSnapList().length);
    };
    update();
    api.on("select", update).on("reInit", update);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) api.plugins().autoplay?.stop();
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);

  const arrow = "inline-flex h-11 w-9 shrink-0 sm:w-11 items-center justify-center text-ink transition hover:text-moss active:scale-90";

  return (
    <div className="grid grid-cols-1 gap-0 sm:gap-6 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:items-center lg:gap-14">
      <div className="flex items-center gap-2.5 sm:flex-col sm:items-stretch sm:gap-0">
        <Quote className="h-6 w-6 shrink-0 -scale-x-100 fill-soft text-soft sm:h-16 sm:w-16" strokeWidth={1} aria-hidden />
        <h3 className="min-w-0 flex-1 font-display text-base leading-snug max-[380px]:text-[15px] sm:mt-6 sm:flex-none sm:text-[1.7rem]">{heading}</h3>
        {count > 1 && (
          <div className="-mr-2 flex shrink-0 items-center sm:mt-8 sm:mr-0 sm:-ml-3 sm:gap-2">
            <button type="button" onClick={() => api?.scrollPrev()} aria-label="Previous review" className={arrow}>
              <ArrowLeft className="h-5 w-5" aria-hidden />
            </button>
            <span className="relative hidden h-0.5 flex-1 bg-line sm:block sm:max-w-40" aria-hidden>
              <span className="absolute inset-y-0 left-0 bg-moss transition-[width] duration-500" style={{ width: `${((index + 1) / count) * 100}%` }} />
            </span>
            <button type="button" onClick={() => api?.scrollNext()} aria-label="Next review" className={arrow}>
              <ArrowRight className="h-5 w-5" aria-hidden />
            </button>
          </div>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="bg-surface p-8 text-muted ring-1 ring-line">Customer reviews will appear here soon.</p>
      ) : (
        <div role="region" aria-roledescription="carousel" aria-label="Customer reviews" className="-mx-4 sm:-mx-6 lg:mx-0">
          <div ref={ref} className="cursor-grab overflow-hidden px-4 pt-3 pb-4 active:cursor-grabbing sm:px-6 sm:py-8 lg:px-4">
            <div className="-ml-3 flex touch-pan-y sm:-ml-6">
              {reviews.map((r, i) => (
                <div key={r.id} className="min-w-0 shrink-0 basis-[78%] pl-3 sm:basis-[52%] sm:pl-6 lg:basis-[45%]" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${reviews.length}`}>
                  <figure className="flex h-full flex-col">
                    {/* Speech bubble with a small tail at the bottom left */}
                    <div className="relative flex flex-1 flex-col bg-surface p-4 drop-shadow-[0_10px_18px_rgba(5,31,32,0.09)] sm:p-8">
                      <blockquote className="flex-1 text-[13px] leading-relaxed text-ink/80 sm:text-base">{r.comment}</blockquote>
                      <div className="mt-2.5 sm:mt-6"><Stars rating={r.rating} className="h-3.5 w-3.5 sm:h-[18px] sm:w-[18px]" /></div>
                      <span className="absolute top-[calc(100%-1px)] left-6 h-4 w-6 bg-surface [clip-path:polygon(0_0,100%_0,0_100%)] sm:left-8 sm:h-5 sm:w-7" aria-hidden />
                    </div>
                    <figcaption className="mt-6 flex items-center gap-2.5 pl-1 sm:mt-9 sm:gap-4">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center bg-moss text-xs sm:text-sm font-semibold text-white sm:h-12 sm:w-12" aria-hidden>
                        {initials(r.name) || "C"}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-semibold sm:text-base">{r.name}</span>
                        <span className="block text-[11px] text-muted sm:text-sm">{mounted ? timeAgo(r.date) : monthYear(r.date)}</span>
                      </span>
                    </figcaption>
                  </figure>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
