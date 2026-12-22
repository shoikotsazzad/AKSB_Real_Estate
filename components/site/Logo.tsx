import Image from "next/image";
import type { Photo } from "@/lib/types";

/** Brand logomark (gold + green "AKSB"), the same on light and dark backgrounds. */
const MARK = { src: "/images/Logomark.svg", w: 75.61, h: 41.04 };

/** Uploaded logo if set, otherwise the AKSB logomark with the company name beside it. `compact` hides the name on phones. */
export function Logo({ name, logo, tone = "dark", compact = false }: { name: string; logo?: Photo; tone?: "dark" | "light"; compact?: boolean }) {
  if (logo) {
    return (
      <span className="relative block h-10 w-36">
        <Image src={logo.url} alt={name} fill sizes="144px" className="object-contain object-left" priority />
      </span>
    );
  }
  const rest = name.split(" ").slice(1).join(" ") || "Properties";
  return (
    <span className="flex items-end gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG mark, no optimisation needed */}
      <img src={MARK.src} alt="" width={MARK.w} height={MARK.h} className="block h-9 w-auto shrink-0 lg:h-10" />
      <span className="sr-only">{name.split(" ")[0]} </span>
      {/* Divider and last text line sit on the same bottom line as the AKSB letters. */}
      <span className={`h-[21px] w-px shrink-0 ${tone === "light" ? "bg-white/25" : "bg-soft"} ${compact ? "max-sm:hidden" : ""}`} aria-hidden />
      <span className={`-mb-[3px] block w-min text-[10px] leading-[13px] font-semibold tracking-[0.2em] uppercase ${tone === "light" ? "text-white/80" : "text-ink/75"} ${compact ? "max-sm:sr-only" : ""}`}>{rest}</span>
    </span>
  );
}
