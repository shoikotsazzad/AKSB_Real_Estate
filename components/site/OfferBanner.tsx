"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import type { Banner } from "@/lib/types";
import { buttonClass } from "@/components/ui/Button";

/** Today in Dhaka as YYYY-MM-DD, whatever the visitor's time zone. */
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

// True once the popup has opened in this page load. Client-side navigation keeps it,
// so the offer shows each time the website is opened (or reloaded), not on every link click.
let shownThisLoad = false;

/** Latest-offer popup: shows when the website is opened, auto-closes after `seconds`, X to close. */
export function OfferBanner({ banner }: { banner: Banner }) {
  const [open, setOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!banner.enabled) return;
    const d = today();
    if (banner.startsAt && d < banner.startsAt) return;
    if (banner.endsAt && d > banner.endsAt) return;
    if (shownThisLoad) return;
    const t = setTimeout(() => {
      shownThisLoad = true; // set only once it actually opens
      setOpen(true);
    }, 350);
    return () => clearTimeout(t);
  }, [banner]);

  const close = useCallback(() => {
    setLeaving(true);
    setTimeout(() => {
      setOpen(false);
      setLeaving(false);
    }, 200);
  }, []);

  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open) return null;
  const seconds = Math.max(2, Math.min(60, banner.seconds || 6));

  return (
    <div className={`fixed inset-0 z-[80] flex items-center justify-center p-4 transition-opacity duration-200 ${leaving ? "opacity-0" : "opacity-100"}`}>
      <div className="absolute inset-0 animate-fade-in bg-deep/60 backdrop-blur-[3px]" onClick={close} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={banner.title || "Latest offer"}
        className="relative w-full max-w-md animate-pop-in overflow-hidden bg-surface shadow-[0_40px_90px_-30px_rgba(5,31,32,0.7)] ring-1 ring-sage/40"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onKeyDown={() => setPaused(true)}
      >
        <button
          ref={closeBtn}
          type="button"
          onClick={close}
          aria-label="Close offer"
          className="absolute top-3 right-3 z-10 inline-flex h-11 w-11 items-center justify-center bg-white/90 text-ink shadow-md backdrop-blur transition hover:bg-white"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>

        {banner.image ? (
          <div className="relative w-full bg-mist" style={{ aspectRatio: `${banner.image.w} / ${banner.image.h}`, maxHeight: "60dvh" }}>
            <Image src={banner.image.url} alt={banner.image.alt || banner.title} fill sizes="448px" className="object-contain" loading="eager" fetchPriority="high" />
            <span className="absolute bottom-4 left-4 bg-mint px-3 py-1 text-xs font-semibold text-deep shadow">Latest Offer</span>
          </div>
        ) : (
          <div className="flex h-40 items-end bg-gradient-to-br from-ink to-moss p-6">
            <span className="bg-white/15 px-3 py-1 text-xs font-medium tracking-wide text-white">Latest Offer</span>
          </div>
        )}

        {(banner.title || banner.text || banner.ctaLabel) && (
          <div className="p-6">
            {banner.title && <h2 className="font-display text-2xl leading-tight">{banner.title}</h2>}
            {banner.text && <p className="mt-2 text-sm leading-relaxed text-muted">{banner.text}</p>}
            {banner.ctaLabel && banner.ctaHref && (
              <Link href={banner.ctaHref} onClick={close} className={buttonClass("primary", "md", "mt-5 w-full")}>
                {banner.ctaLabel} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            )}
          </div>
        )}

        {/* Countdown bar; pauses while hovered or used with the keyboard. */}
        <div className="h-1 w-full bg-mist" aria-hidden>
          <div
            className="h-full bg-gradient-to-r from-moss to-sage"
            style={{ animation: `offer-countdown ${seconds}s linear forwards`, animationPlayState: paused ? "paused" : "running" }}
            onAnimationEnd={close}
          />
        </div>
        <style>{`@keyframes offer-countdown{from{width:100%}to{width:0%}}@media (prefers-reduced-motion: reduce){[style*="offer-countdown"]{animation-duration:${seconds}s !important}}`}</style>
      </div>
    </div>
  );
}
