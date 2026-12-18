import Image from "next/image";
import type { Partner } from "@/lib/types";

/**
 * Partner logos (grayscale, colour on hover). Without a logo the name is shown
 * as a wordmark: initials badge above the name on phones / tablets, side by
 * side on wide screens. Long names always wrap inside the tile.
 */
export function PartnerStrip({ partners }: { partners: Partner[] }) {
  const tile =
    "group flex h-full min-h-16 min-w-0 items-center justify-center rounded-2xl bg-bg px-2.5 py-3 ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-sage sm:px-3 xl:justify-start xl:px-4";

  return (
    <ul className="grid w-full min-w-0 flex-1 grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
      {partners.map((p) => {
        const inner = p.logo ? (
          <span className="relative block h-10 w-full">
            <Image src={p.logo.url} alt={p.name} fill sizes="200px" className="object-contain grayscale transition duration-300 group-hover:grayscale-0" />
          </span>
        ) : (
          <span className="flex min-w-0 flex-col items-center gap-1.5 text-center text-ink/75 transition group-hover:text-ink xl:flex-row xl:gap-2.5 xl:text-left">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-moss text-[11px] font-bold text-white" aria-hidden>
              {p.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2)}
            </span>
            <span className="max-w-full text-xs leading-tight font-semibold [overflow-wrap:anywhere] sm:text-[13px] xl:text-sm">{p.name}</span>
          </span>
        );
        return (
          <li key={p.id} className="min-w-0">
            {p.url ? (
              <a href={p.url} target="_blank" rel="noopener noreferrer" className={tile}>
                {inner}
              </a>
            ) : (
              <div className={tile}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
