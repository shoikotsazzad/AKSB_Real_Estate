import Image from "next/image";
import type { Photo } from "@/lib/types";

/** Brand logomark (gold + green "AKSB"), the same on light and dark backgrounds. */
const MARK = { src: "/images/Logomark.svg", w: 75.61, h: 41.04 };

/** Uploaded logo if set, otherwise the AKSB logomark with the company name beside it. `compact` makes the whole logo a little smaller on phones (name stays visible). */
export function Logo({ name, logo, tone = "dark", compact = false }: { name: string; logo?: Photo; tone?: "dark" | "light"; compact?: boolean }) {
  if (logo) {
    return (
      <span className="relative block h-10 w-36">
        <Image src={logo.url} alt={name} fill sizes="144px" className="object-contain object-left" preload />
      </span>
    );
  }
  const rest = name.split(" ").slice(1).join(" ") || "Properties";
  return (
    <span className={`flex items-end ${compact ? "gap-2 min-[360px]:gap-2.5 sm:gap-3" : "gap-3"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG mark, no optimisation needed */}
      <img src={MARK.src} alt="" width={MARK.w} height={MARK.h} className={`block w-auto shrink-0 lg:h-10 ${compact ? "h-7 min-[360px]:h-8 sm:h-9" : "h-9"}`} />
      <span className="sr-only">{name.split(" ")[0]} </span>
      {/* Divider and last text line sit on the same bottom line as the AKSB letters. */}
      <span className={`w-px shrink-0 ${tone === "light" ? "bg-white/25" : "bg-soft"} ${compact ? "h-[17px] min-[360px]:h-[19px] sm:h-[21px]" : "h-[21px]"}`} aria-hidden />
      <span className={`block w-min font-semibold uppercase ${tone === "light" ? "text-white/80" : "text-ink/75"} ${compact ? "-mb-[2px] text-[8.5px] leading-[11px] tracking-[0.16em] min-[360px]:-mb-[2.5px] min-[360px]:text-[9px] min-[360px]:leading-[12px] min-[360px]:tracking-[0.2em] sm:-mb-[3px] sm:text-[10px] sm:leading-[13px]" : "-mb-[3px] text-[10px] leading-[13px] tracking-[0.2em]"}`}>{rest}</span>
    </span>
  );
}
