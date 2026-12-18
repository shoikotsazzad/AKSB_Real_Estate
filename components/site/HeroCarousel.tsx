"use client";

import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import AutoScroll from "embla-carousel-auto-scroll";
import { useEffect, useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import type { Project } from "@/lib/types";
import { STATUS_LABEL, coverOf } from "@/lib/format";
import { Img } from "@/components/ui/Img";

type Item = { project: Project; location: string };

/**
 * Opening project strip. Cards drift right → left and sit on a staggered
 * up / down rhythm. Hovering a card enlarges it while the others step back.
 * Drag / swipe any time; auto-scroll pauses on hover and focus.
 */
export function HeroCarousel({ items }: { items: Item[] }) {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Loop needs enough slides to fill wide screens. Keep an even count so the
  // up / down rhythm stays unbroken where the loop joins.
  const slides = useMemo(() => {
    if (items.length === 0) return [];
    const out: (Item & { key: string })[] = [];
    let round = 0;
    while (out.length < 14 || out.length % 2) {
      items.forEach((it) => out.push({ ...it, key: `${it.project.id}-${round}` }));
      round++;
    }
    return out;
  }, [items]);

  const plugins = useMemo(
    () =>
      reduced
        ? []
        : [AutoScroll({ speed: 0.8, direction: "forward", startDelay: 400, stopOnInteraction: false, stopOnMouseEnter: true, stopOnFocusIn: true })],
    [reduced],
  );
  const [ref] = useEmblaCarousel({ loop: true, dragFree: true, align: "start" }, plugins);

  if (!slides.length) return null;
  return (
    <div className="relative" role="region" aria-roledescription="carousel" aria-label="Our projects">
      <div ref={ref} className="cursor-grab overflow-hidden pt-4 pb-10 active:cursor-grabbing sm:py-14">
        <div className="group/track flex touch-pan-y">
          {slides.map(({ key, project, location }, i) => (
            <div
              key={key}
              className="relative min-w-0 shrink-0 basis-[52%] px-1.5 hover:z-20 focus-within:z-20 min-[480px]:basis-[40%] sm:basis-[260px] sm:px-3 lg:basis-[280px]"
              inert={i >= items.length}
            >
              <div className={i % 2 ? "translate-y-6 sm:translate-y-12" : "-translate-y-1 sm:-translate-y-4"}>
                <div
                  className="animate-pop-in transition duration-500 ease-[var(--ease-out-soft)] group-hover/track:scale-[0.94] group-hover/track:opacity-75 hover:scale-[1.12]! hover:opacity-100! focus-within:scale-[1.12]! focus-within:opacity-100!"
                  style={{ animationDelay: `${Math.min(i, 7) * 70}ms` }}
                >
                  <ShowcaseCard project={project} location={location} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Soft edge fades */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-bg to-transparent sm:w-20" aria-hidden />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-bg to-transparent sm:w-20" aria-hidden />
    </div>
  );
}

function ShowcaseCard({ project: p, location }: Item) {
  const year = p.date.match(/\d{4}/)?.[0] ?? p.date;
  return (
    <Link href={`/projects/${p.slug}`} className="group block select-none" draggable={false}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem] sm:rounded-[1.4rem] bg-mist shadow-[0_18px_40px_-24px_rgba(5,31,32,0.55)] ring-1 ring-deep/5 transition-shadow duration-500 group-hover:shadow-[0_30px_60px_-24px_rgba(5,31,32,0.7)]">
        <Img photo={coverOf(p)} sizes="(min-width:640px) 300px, 52vw" className="pointer-events-none transition-transform duration-[1.2s] ease-out group-hover:scale-[1.08]" />
        <div className="absolute inset-0 bg-gradient-to-t from-deep/70 via-deep/5 to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-100" aria-hidden />
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 sm:top-3 sm:left-3">
          <span className="rounded-full bg-white/85 px-2 py-0.5 text-[9px] font-semibold tracking-wide text-deep uppercase backdrop-blur sm:px-2.5 sm:py-1 sm:text-[10px]">{STATUS_LABEL[p.status]}</span>
          <span className="hidden rounded-full border border-white/40 bg-deep/30 px-2.5 py-1 text-[10px] font-medium tracking-wide text-white uppercase backdrop-blur sm:inline">{p.storeys} storeys</span>
        </div>
        {/* "View" bubble, as in the reference */}
        <span
          className="absolute top-1/2 left-1/2 inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 scale-50 items-center justify-center rounded-full bg-mint/90 text-sm font-medium text-deep opacity-0 shadow-lg backdrop-blur transition duration-500 group-hover:scale-100 group-hover:opacity-100"
          aria-hidden
        >
          View
        </span>
        <span className="absolute inset-x-4 bottom-4 h-0.5 origin-left scale-x-0 rounded-full bg-sage transition-transform duration-700 group-hover:scale-x-100" aria-hidden />
      </div>
      <h3 className="mt-3 truncate font-display text-base leading-tight text-ink transition-colors group-hover:text-moss sm:mt-4 sm:text-xl">{p.name}</h3>
      <p className="mt-1 flex items-center gap-1 truncate text-[11px] text-muted sm:text-xs">
        <MapPin className="h-3.5 w-3.5" aria-hidden /> {location}, Dhaka
      </p>
      <p className="text-[11px] text-muted sm:text-xs">{p.dateLabel === "launch" ? "Launch" : "Handover"} {year}</p>
    </Link>
  );
}
