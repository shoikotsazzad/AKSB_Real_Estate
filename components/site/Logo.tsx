import Image from "next/image";
import type { Photo } from "@/lib/types";

/** Brand logomark (public/images/Logomark.svg, gold + green "AKSB"). */
const MARK = { url: "/images/Logomark.svg", w: 75.61, h: 41.04 };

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
    <span className="group/logo flex items-center gap-3">
      <span
        className={`inline-flex shrink-0 items-center justify-center transition-transform duration-300 group-hover/logo:-translate-y-0.5 ${
          tone === "light" ? "rounded-xl bg-white px-2 py-1.5" : ""
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG mark, no optimisation needed */}
        <img src={MARK.url} alt="" width={MARK.w} height={MARK.h} className="h-9 w-auto lg:h-10" />
      </span>
      <span className={`border-l pl-3 leading-tight ${tone === "light" ? "border-white/20" : "border-line"} ${compact ? "max-sm:sr-only" : ""}`}>
        <span className="sr-only">{name.split(" ")[0]} </span>
        <span className={`block max-w-[6.5rem] text-[10px] font-semibold tracking-[0.2em] uppercase ${tone === "light" ? "text-white/80" : "text-ink/75"}`}>{rest}</span>
      </span>
    </span>
  );
}
