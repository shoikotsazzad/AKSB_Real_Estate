import Image from "next/image";
import type { Photo } from "@/lib/types";

/** Uploaded logo if set, otherwise a neutral wordmark built from the company name. */
export function Logo({ name, logo, tone = "dark" }: { name: string; logo?: Photo; tone?: "dark" | "light" }) {
  if (logo) {
    return (
      <span className="relative block h-10 w-36">
        <Image src={logo.url} alt={name} fill sizes="144px" className="object-contain object-left" priority />
      </span>
    );
  }
  const [first, ...rest] = name.split(" ");
  const color = tone === "light" ? "text-white" : "text-ink";
  return (
    <span className={`flex items-center gap-2.5 ${color}`}>
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden className="shrink-0">
        <rect width="34" height="34" rx="9" fill="currentColor" />
        <g fill={tone === "light" ? "#051f20" : "#daf1de"}>
          <rect x="8" y="14" width="5" height="12" rx="1" />
          <rect x="14.5" y="8" width="5" height="18" rx="1" />
          <rect x="21" y="11" width="5" height="15" rx="1" />
        </g>
      </svg>
      <span className="leading-none">
        <span className="block font-display text-lg tracking-tight">{first}</span>
        <span className={`mt-0.5 block text-[10px] uppercase tracking-[0.18em] ${tone === "light" ? "text-white/60" : "text-muted"}`}>
          {rest.join(" ") || "Properties"}
        </span>
      </span>
    </span>
  );
}
